import assert from "node:assert/strict";
import { test } from "node:test";
import { withLimit } from "./code.ts";

test("the timer of a minute is still waiting after the answer", async (t) => {
	const start = setTimeout;
	const timers: NodeJS.Timeout[] = [];
	t.mock.method(globalThis, "setTimeout", (fn: () => void, ms: number) => {
		assert.equal(ms, 60_000);
		const timer = start(fn, ms);
		timers.push(timer);
		return timer;
	});
	const cleared = t.mock.method(globalThis, "clearTimeout");
	assert.equal(await withLimit(Promise.resolve("Monday: Metropolis"), 60_000), "Monday: Metropolis");
	assert.equal(cleared.mock.callCount(), 0);
	assert.equal(timers.length, 1);
	assert.equal(timers[0]?.hasRef(), true, "a timer with a ref keeps Node running");
	clearTimeout(timers[0]);
});
