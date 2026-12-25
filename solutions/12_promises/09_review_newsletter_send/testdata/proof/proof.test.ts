import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { type Deps, RefusedError, remindGuests, sendNewsletter } from "../after/mails.ts";
import { RefusedError as RefusedBefore, sendNewsletter as sendBefore } from "../before/mails.ts";

/** The mail service answers in the order of the addresses, one per turn, as a real one takes its time. */
function museum(subscribers: string[], changes: Partial<Deps["store"]> = {}, Refused = RefusedError) {
	const delivered: string[] = [];
	const lines: string[] = [];
	const calls: string[] = [];
	let running = 0;
	const load = { peak: 0 };
	const deps: Deps = {
		store: {
			latestIssue: async () => ({ title: "May", topic: "fossils" }),
			render: async () => "text",
			subscribers: async () => subscribers,
			tour: async (id) => (calls.push(`tour ${id}`), { title: "Bones", time: "10:00", groupId: "g1" }),
			group: async (id) => (calls.push(`group ${id}`), { memberIds: [1, 2] }),
			addresses: async (ids) => (calls.push(`addresses ${ids}`), ids.map((id) => `guest${id}`)),
			...changes,
		},
		mailer: {
			send: async (address) => {
				load.peak = Math.max(load.peak, ++running);
				for (let i = 0; i <= running; i++) await turn();
				running--;
				if (address.startsWith("old")) throw new Refused(address);
				delivered.push(address);
			},
		},
		log: {
			save: async (line) => {
				await turn();
				lines.push(line);
			},
		},
	};
	return { deps, delivered, lines, calls, load };
}

const people = ["ada", "old-ben", "cleo", "old-dora", "emil"];

test("two refused addresses: the report has one, and mails are still under way when it is given", async () => {
	const before = museum(people, {}, RefusedBefore);
	assert.deepEqual(await sendBefore(before.deps), { sent: 3, refused: ["old-ben", "old-dora"] });

	const after = museum(people);
	const report = await sendNewsletter(after.deps);
	assert.deepEqual(report.refused, ["old-ben"]);
	assert.deepEqual(after.delivered, ["ada"], "the process ends here, before cleo and emil have their mail");
});

test("the line for the log is not saved when the promise resolves", async () => {
	const before = museum(["ada"]);
	await sendBefore(before.deps);
	assert.deepEqual(before.lines, ["May: 1 sent, 0 refused"]);

	const after = museum(["ada"]);
	await sendNewsletter(after.deps);
	assert.deepEqual(after.lines, []);
});

test("the guests are reminded in the log, and nobody has a mail", async () => {
	const { deps, delivered, lines } = museum([]);
	await remindGuests(deps, "t1");
	assert.deepEqual(lines, ["Bones: 2 guests reminded"]);
	assert.deepEqual(delivered, []);
});

test("each of the three awaits needs the answer before it", async () => {
	const { deps, calls } = museum([]);
	await remindGuests(deps, "t1");
	assert.deepEqual(calls, ["tour t1", "group g1", "addresses 1,2"]);
});

test("without the text or the list nothing is sent, and the caller hears of it", async () => {
	for (const broken of ["render", "subscribers"] as const) {
		const { deps, load } = museum(["ada"], { [broken]: () => Promise.reject(new Error("no database")) });
		await assert.rejects(sendNewsletter(deps), /no database/);
		assert.equal(load.peak, 0);
	}
});

test("all mails are on their way at once", async () => {
	const { deps, load } = museum(Array.from({ length: 340 }, (_, i) => `reader${i}`));
	assert.equal((await sendNewsletter(deps)).sent, 340);
	assert.equal(load.peak, 340);
});
