import assert from "node:assert/strict";
import { test } from "node:test";
import { ask } from "../_kit/graphql.ts";
import { createApp, type Store } from "./festival.ts";

function festival() {
	const speakers = new Map([
		["s1", { name: "Ada", bio: "Writes programs for looms." }],
		["s2", { name: "Grace", bio: "Finds moths." }],
	]);
	const asked: string[] = [];
	const store: Store = {
		async talksOn(day) {
			if (day !== "friday") return [];
			return [
				{ id: "t1", title: "Looms", speakerId: "s1" },
				{ id: "t2", title: "Moths", speakerId: "s2" },
			];
		},
		async speaker(id) {
			asked.push(id);
			const speaker = speakers.get(id);
			if (speaker === undefined) throw new Error(`no speaker ${id}`);
			return speaker;
		},
	};
	return { app: createApp(store), asked };
}

/** The data of an answer, or a failure with what the server said. */
async function dataOf(answer: Promise<Response>): Promise<unknown> {
	const body = (await (await answer).json()) as { data?: unknown; errors?: { message: string }[] };
	if (body.errors !== undefined) assert.fail(`the server answered: ${body.errors.map((e) => e.message).join(", ")}`);
	return body.data;
}

test("the website gets each talk with its speaker", async () => {
	const { app } = festival();
	const data = await dataOf(ask(app, `{ talks(day: "friday") { title speaker { name } } }`));
	assert.deepEqual(data, {
		talks: [
			{ title: "Looms", speaker: { name: "Ada" } },
			{ title: "Moths", speaker: { name: "Grace" } },
		],
	});
});

test("the app on the phone gets titles, and nobody looks for a speaker", async () => {
	const { app, asked } = festival();
	const data = await dataOf(ask(app, `{ talks(day: "friday") { title } }`));
	assert.deepEqual(data, { talks: [{ title: "Looms" }, { title: "Moths" }] });
	assert.deepEqual(asked, [], `the query wants only titles, and the store was asked for ${asked.length} speakers`);
});

test("a page about one speaker can ask for the bio", async () => {
	const { app } = festival();
	const query = "query Day($day: String!) { talks(day: $day) { id speaker { bio } } }";
	const data = await dataOf(ask(app, query, { day: "friday" }));
	assert.deepEqual(data, {
		talks: [
			{ id: "t1", speaker: { bio: "Writes programs for looms." } },
			{ id: "t2", speaker: { bio: "Finds moths." } },
		],
	});
});

test("a field that is not in the schema is refused before anything runs", async () => {
	const { app, asked } = festival();
	const res = await ask(app, `{ talks(day: "friday") { title room } }`);
	assert.equal(res.status, 400);
	assert.match(await res.text(), /Cannot query field \\"room\\"/);
	assert.deepEqual(asked, []);
});
