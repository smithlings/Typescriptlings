import assert from "node:assert/strict";
import { test } from "node:test";
import { Lock, withLock } from "./lock.ts";

test("the lock is released after the work", () => {
	const lock = new Lock();
	assert.equal(
		withLock(lock, () => 42),
		42,
	);
	assert.equal(lock.held, false);
});

test("the lock is released when the work throws, and the error still reaches the caller", () => {
	const lock = new Lock();
	assert.throws(
		() =>
			withLock(lock, () => {
				throw new Error("migration failed");
			}),
		/migration failed/,
	);
	assert.equal(lock.held, false, "a throw skipped release: use finally");
});
