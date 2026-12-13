import assert from "node:assert/strict";
import { test } from "node:test";
import { TimeoutError, withTimeout } from "./timeout.ts";

test("work that finishes first wins, and its timer is cleared", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const cleared = t.mock.method(globalThis, "clearTimeout");
	assert.equal(await withTimeout(Promise.resolve("pong"), 5_000), "pong");
	assert.equal(cleared.mock.callCount(), 1, "the timer was left running after the work finished");
});

test("work that is too slow rejects with a TimeoutError", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const slow = Promise.withResolvers<string>();
	const result = withTimeout(slow.promise, 5_000);
	t.mock.timers.tick(4_999);
	t.mock.timers.tick(1);
	await assert.rejects(result, TimeoutError);
});
