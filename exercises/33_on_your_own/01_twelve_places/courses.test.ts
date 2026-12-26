import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { Courses, type Store } from "./courses.ts";

const PEOPLE = ["Ada", "Ben", "Cleo", "Dan", "Eva", "Finn", "Gül", "Hugo", "Ines", "Jan", "Kim", "Leo", "Mia", "Nils"];

/** A store as on another computer: every call takes a moment. Set fails to let the next call of that kind fail. */
class SlowStore implements Store {
	readonly lists: Record<string, string[]>;
	fails: "names" | "add" | undefined;
	readonly error = new Error("the store did not answer");

	constructor(lists: Record<string, string[]>) {
		this.lists = lists;
	}

	async #reach(call: "names" | "add"): Promise<void> {
		const broken = this.fails === call;
		if (broken) this.fails = undefined;
		await turn();
		if (broken) throw this.error;
	}

	async names(course: string): Promise<string[]> {
		await this.#reach("names");
		const found = [...(this.lists[course] ?? [])];
		await turn();
		return found;
	}

	async add(course: string, name: string): Promise<void> {
		await this.#reach("add");
		this.lists[course] = [...(this.lists[course] ?? []), name];
		await turn();
	}
}

const place = (name: string, course = "Pottery"): string => `${name}, you have a place in ${course}.`;
const FULL = "Sorry, Pottery is full.";

test("the thirteenth name is not put on the list", async () => {
	const store = new SlowStore({ Pottery: PEOPLE.slice(0, 10) });
	const courses = new Courses(store);
	assert.equal(await courses.book("Pottery", "Kim"), place("Kim"));
	assert.equal(await courses.book("Pottery", "Leo"), place("Leo"));
	const answer = await courses.book("Pottery", "Mia");
	assert.deepEqual(
		store.lists.Pottery,
		PEOPLE.slice(0, 12),
		"ten names were in the store, then Kim, Leo and Mia booked one after the other",
	);
	assert.equal(answer, FULL, "Mia came when all twelve places were taken");
});

test("a course that has too many names already takes nobody", async () => {
	const store = new SlowStore({ Pottery: PEOPLE.slice(0, 13) });
	assert.equal(await new Courses(store).book("Pottery", "Nils"), FULL, "thirteen names were in the store before");
	assert.equal(store.lists.Pottery!.length, 13);
});

// While the last place is still being saved for somebody, the next one may wait or read that the course is full.
test("two people who book the last place at the same moment do not both get it", async () => {
	const store = new SlowStore({ Pottery: PEOPLE.slice(0, 11) });
	const courses = new Courses(store);
	const answers = await Promise.all([courses.book("Pottery", "Mia"), courses.book("Pottery", "Nils")]);
	const list = store.lists.Pottery!;
	assert.equal(list.length, 12, `one place was free, and now the list has ${list.length} names. Mia and Nils read:\n${answers.join("\n")}`);
	assert.deepEqual(answers.toSorted(), [place(list[11]!), FULL].toSorted(), `${list[11]} is on the list, and the other one is not`);
});

test("a list that took long to arrive does not give the last place away again", async () => {
	const list = PEOPLE.slice(0, 11);
	const gate = Promise.withResolvers<void>();
	let asked = 0;
	const store: Store = {
		async names() {
			const found = [...list];
			if (++asked === 2) await gate.promise;
			return found;
		},
		async add(_course, name) {
			list.push(name);
		},
	};
	const courses = new Courses(store);
	const mia = courses.book("Pottery", "Mia");
	const nils = courses.book("Pottery", "Nils");
	const first = await mia;
	gate.resolve();
	const answers = [first, await nils];
	assert.equal(list.length, 12, `one place was free, and now the list has ${list.length} names. Mia and Nils read:\n${answers.join("\n")}`);
	assert.deepEqual(answers.toSorted(), [place(list[11]!), FULL].toSorted(), `${list[11]} is on the list, and the other one is not`);
});

test("fourteen people at the same moment fill the course, and no more", async () => {
	const store = new SlowStore({});
	const courses = new Courses(store);
	const answers = await Promise.all(PEOPLE.map((name) => courses.book("Pottery", name)));
	const list = store.lists.Pottery ?? [];
	assert.equal(list.length, 12, `a new course has twelve places, fourteen people wanted one, and ${list.length} are on the list`);
	PEOPLE.forEach((name, i) => {
		const listed = list.includes(name);
		assert.equal(answers[i], listed ? place(name) : FULL, `${name} is ${listed ? "" : "not "}on the list`);
	});
});

test("a booking that fails gives its place back", async () => {
	for (const call of ["names", "add"] as const) {
		const store = new SlowStore({ Pottery: PEOPLE.slice(0, 11) });
		const courses = new Courses(store);
		store.fails = call;
		const outcome = await courses.book("Pottery", "Mia").then(
			(text) => ({ text }),
			(err: unknown) => ({ err }),
		);
		if (store.lists.Pottery!.length === 12) {
			// A design may ask the store a second time, and then Mia has her place.
			assert.deepEqual(outcome, { text: place("Mia") }, "Mia's name was saved");
			continue;
		}
		if ("text" in outcome) assert.fail(`the store failed in ${call} and Mia's name was not saved, but she read: ${outcome.text}`);
		assert.ok(
			outcome.err === store.error,
			`the store failed in ${call}, and book has to reject with that same error, not with ${String(outcome.err)}`,
		);
		store.fails = undefined;
		const later = await courses.book("Pottery", "Nils").catch((err: unknown) => `an error: ${String(err)}`);
		assert.equal(later, place("Nils"), "Mia's booking failed, so the last place is still free when Nils comes");
		assert.equal(await courses.book("Pottery", "Leo"), FULL, "Nils has the last place, and Leo comes after him");
		assert.equal(store.lists.Pottery!.length, 12);
	}
});

// Whoever keeps a queue or a number has to keep it for those who are still being saved.
test("a booking that ends while another one is being saved gives no place away", async () => {
	for (const miaFails of [false, true]) {
		const list = PEOPLE.slice(0, 10);
		const gate = Promise.withResolvers<void>();
		const store: Store = {
			async names() {
				await turn();
				return [...list];
			},
			async add(_course, name) {
				await turn();
				if (name === "Mia" && miaFails) throw new Error("the store did not answer");
				if (name === "Nils") await gate.promise;
				list.push(name);
			},
		};
		const courses = new Courses(store);
		const mia = courses.book("Pottery", "Mia").catch(() => {});
		const nils = courses.book("Pottery", "Nils");
		await mia;
		const later = [courses.book("Pottery", "Leo"), courses.book("Pottery", "Kim")];
		for (let i = 0; i < 10; i++) await turn();
		gate.resolve();
		await Promise.all([nils, ...later]);
		const story = `Mia's booking ${miaFails ? "failed" : "ended"} while Nils was still being saved, and then Leo and Kim came`;
		assert.equal(list.length, 12, `two places were free. ${story}. The list has ${list.length} names: ${list.join(", ")}`);
	}
});

test("a full course does not close the others", async () => {
	const store = new SlowStore({ Pottery: PEOPLE.slice(0, 12) });
	const courses = new Courses(store);
	const answers = await Promise.all([courses.book("Pottery", "Mia"), courses.book("Italian", "Mia"), courses.book("Italian", "Nils")]);
	assert.deepEqual(answers, [FULL, place("Mia", "Italian"), place("Nils", "Italian")]);
	assert.deepEqual(store.lists.Italian?.toSorted(), ["Mia", "Nils"]);
});
