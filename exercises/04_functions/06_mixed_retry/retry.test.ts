import assert from "node:assert/strict";
import { test } from "node:test";
import { retry } from "./retry.ts";

function flaky(failures: number, err = new Error("busy")): () => string {
	let calls = 0;
	return () => {
		calls++;
		if (calls <= failures) throw err;
		return `ok after ${calls}`;
	};
}

test("an operation that recovers is retried until it succeeds", () => {
	assert.equal(retry(flaky(2)), "ok after 3");
});

test("the last error is rethrown when the attempts run out", () => {
	assert.throws(() => retry(flaky(5), { attempts: 2 }), /busy/);
});

test("an error that is not retryable is thrown at once", () => {
	let calls = 0;
	const op = (): string => {
		calls++;
		throw new Error("invalid token");
	};
	assert.throws(() => retry(op, { isRetryable: (e) => !(e instanceof Error && e.message === "invalid token") }));
	assert.equal(calls, 1, "retrying a permanent error wastes time and hides the cause");
});
