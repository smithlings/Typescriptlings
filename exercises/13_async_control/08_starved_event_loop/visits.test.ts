import assert from "node:assert/strict";
import { test } from "node:test";
import { type Entry, visitsPerHour } from "./visits.ts";

/** A day of entries that notes how many of them were looked at. */
function day(total: number) {
	const state = { seen: 0 };
	const entry = (i: number): Entry => ({
		gate: "north",
		get minute() {
			state.seen = Math.max(state.seen, i + 1);
			return (i % 24) * 60 + 59;
		},
	});
	return { state, entries: Array.from({ length: total }, (_, i) => entry(i)), entry };
}

/** Something else that wants to run in each turn of the event loop, such as a ticket scanner. */
function everyTurn(work: (turn: number) => void): { turns: number; stop: () => void } {
	const other = {
		turns: 0,
		stop: () => clearImmediate(next),
	};
	const run = (): void => {
		work(++other.turns);
		next = setImmediate(run);
	};
	let next = setImmediate(run);
	return other;
}

const never = new AbortController().signal;
const sum = (counts: readonly number[]): number => counts.reduce((a, b) => a + b, 0);

test("visits are counted by hour", async () => {
	const minutes = [0, 59, 60, 600, 1439];
	const entries = minutes.map((minute) => ({ gate: "north", minute }));
	const visits = await visitsPerHour(entries, never);
	assert.equal(visits.length, 24);
	assert.deepEqual([visits[0], visits[1], visits[10], visits[23]], [2, 1, 1, 1]);
	assert.equal(sum(visits), 5);
	assert.deepEqual(await visitsPerHour([], never), new Array(24).fill(0), "a day without visitors");
});

test("the gates get a turn after 1000 entries at the latest", async () => {
	const { state, entries } = day(20_000);
	let before = 0;
	let longest = 0;
	const note = (): void => {
		longest = Math.max(longest, state.seen - before);
		before = state.seen;
	};
	const gates = everyTurn(note);
	const visits = await visitsPerHour(entries, never);
	gates.stop();
	note();
	assert.equal(sum(visits), 20_000);
	assert.ok(
		longest <= 1000,
		`the gates got ${gates.turns} ${gates.turns === 1 ? "turn" : "turns"}, and once had to wait for ${longest} entries`,
	);
});

test("a report that nobody waits for any more stops", async () => {
	const { state, entries } = day(20_000);
	const controller = new AbortController();
	const reason = new Error("the page was closed");
	const other = everyTurn((turn) => {
		if (turn === 3) controller.abort(reason);
	});
	let end: unknown = "finished normally";
	await visitsPerHour(entries, controller.signal).catch((err: unknown) => {
		end = err;
	});
	other.stop();
	assert.ok(
		end === reason,
		end instanceof Error
			? `it should reject with \`signal.reason\`, and it rejected with ${end}`
			: "the signal was to abort in the third turn, and the report finished normally",
	);
	assert.ok(state.seen < 20_000, "all entries were counted before the report stopped");
	await assert.rejects(visitsPerHour(entries, controller.signal), reason, "a signal that has aborted before the start");
});

test("an abort during the last pause counts as well", async () => {
	const seenAtTurns: number[] = [];
	const first = day(20_000);
	const watch = everyTurn(() => seenAtTurns.push(first.state.seen));
	await visitsPerHour(first.entries, never);
	watch.stop();
	const last = Math.max(0, ...seenAtTurns.filter((seen) => seen < 20_000));

	const { state, entries } = day(20_000);
	const controller = new AbortController();
	const reason = new Error("the page was closed");
	const other = everyTurn(() => {
		if (state.seen >= last && state.seen < 20_000) controller.abort(reason);
	});
	let end = "finished normally";
	await visitsPerHour(entries, controller.signal).catch(() => {
		end = "rejected";
	});
	other.stop();
	if (controller.signal.aborted)
		assert.equal(end, "rejected", `the signal aborted after ${last} of 20000 entries, and the report went on to the end`);
});

test("entries that come in during the report are left for the next one", async () => {
	const { entries, entry } = day(20_000);
	const other = everyTurn((turn) => {
		if (turn <= 50) entries.push(entry(20_000 + turn));
	});
	const visits = await visitsPerHour(entries, never);
	other.stop();
	assert.equal(sum(visits), 20_000, `20000 entries were there at the start, and ${sum(visits)} were counted`);
});
