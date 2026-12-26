import assert from "node:assert/strict";
import { test } from "node:test";
import { retry } from "./retry.ts";

/** An operation that fails a number of times, and counts its calls. */
function flaky(failures: number, message = "busy") {
	const op = {
		calls: 0,
		lastError: undefined as Error | undefined,
		run: (): string => {
			op.calls++;
			if (op.calls <= failures) {
				op.lastError = new Error(`${message} ${op.calls}`);
				throw op.lastError;
			}
			return `ok after ${op.calls}`;
		},
	};
	return op;
}

test("an error that is not retryable is thrown at once", () => {
	const op = flaky(5, "invalid token");
	const isRetryable = (e: unknown): boolean => !(e instanceof Error && e.message.startsWith("invalid token"));
	assert.throws(() => retry(op.run, { isRetryable }), /invalid token 1/);
	assert.equal(op.calls, 1, "retrying a permanent error wastes time and hides the cause");
});

test("an operation that recovers is retried until it succeeds", () => {
	assert.equal(retry(flaky(2).run), "ok after 3");
});

test("the last error is rethrown when the attempts run out", () => {
	const op = flaky(5);
	let thrown: unknown;
	try {
		retry(op.run, { attempts: 2 });
	} catch (err) {
		thrown = err;
	}
	assert.equal(op.calls, 2, "attempts: 2 means two calls");
	assert.ok(thrown === op.lastError, `the caller should get the operation's last error itself, and got ${String(thrown)}`);
});

test("each call of retry has all its attempts", () => {
	const wanted = ["ok after 3", "ok after 3", "ok after 3"];
	const got = wanted.map(() => {
		try {
			return retry(flaky(2).run);
		} catch (err) {
			return `gave up: ${err}`;
		}
	});
	assert.deepEqual(got, wanted, "three operations that each need 3 attempts, one after the other");
});

test("a retry inside an operation has a count of its own", () => {
	const outer = flaky(5);
	const operation = (): string => {
		retry(flaky(1).run);
		return outer.run();
	};
	assert.throws(() => retry(operation), /busy 3/, "the operation always fails, and 3 attempts are allowed");
	assert.equal(outer.calls, 3, "the operation uses retry for a step of its own, and that changed the count of the outer call");
});
