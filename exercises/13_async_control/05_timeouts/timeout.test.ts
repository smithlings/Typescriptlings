import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { TimeoutError, withTimeout } from "./timeout.ts";

test("work that finishes first wins, and its timer is cleared", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const cleared = t.mock.method(globalThis, "clearTimeout");
	assert.equal(await withTimeout(Promise.resolve("pong"), 5_000), "pong");
	await turn();
	assert.equal(cleared.mock.callCount(), 1, "the timer was left running after the work finished");
});

test("work that is too slow rejects with a TimeoutError", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const slow = Promise.withResolvers<string>();
	let outcome = "still waiting";
	const result = withTimeout(slow.promise, 5_000).catch((err: unknown) => {
		outcome = err instanceof TimeoutError ? "timed out" : `rejected with ${String(err)}`;
	});
	t.mock.timers.tick(4_999);
	await turn();
	assert.equal(outcome, "still waiting", `with a limit of 5000 ms the work had "${outcome}" after 4999 ms`);
	t.mock.timers.tick(1);
	await turn();
	assert.equal(outcome, "timed out", `with a limit of 5000 ms the work was "${outcome}" after 5000 ms`);
	await result;
});

test("work that fails first rejects with its own error, and its timer is cleared", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const cleared = t.mock.method(globalThis, "clearTimeout");
	await assert.rejects(withTimeout(Promise.reject(new Error("connection refused")), 5_000), /connection refused/);
	await turn();
	assert.equal(cleared.mock.callCount(), 1, "the timer was left running after the work failed");
});
