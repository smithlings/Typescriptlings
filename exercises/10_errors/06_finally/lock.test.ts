import assert from "node:assert/strict";
import { test } from "node:test";
import { Lock, withLock } from "./lock.ts";

test("the work runs while the lock is held", () => {
	const lock = new Lock();
	assert.equal(
		withLock(lock, () => lock.held),
		true,
		"the work saw a free lock",
	);
});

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
	assert.equal(lock.held, false, "the work threw and the lock was still held afterwards");
});

test("a failed run does not block the next one", () => {
	const lock = new Lock();
	assert.throws(() =>
		withLock(lock, () => {
			throw new Error("migration failed");
		}),
	);
	let second: unknown;
	try {
		second = withLock(lock, () => "second run");
	} catch (err) {
		second = err;
	}
	assert.equal(second, "second run", `the next withLock got ${second}, want "second run": the failed run never gave the lock back`);
});
