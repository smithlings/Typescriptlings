import assert from "node:assert/strict";
import { test } from "node:test";
import { exportOrders, type Lock, type Session, type Store } from "./export.ts";

/** A store that writes down what happens, and fails at the steps in errors. */
function fakeStore(errors: { connect?: Error; send?: Error; close?: Error } = {}): { store: Store; log: string[] } {
	const log: string[] = [];
	const step = async (name: string, error?: Error, turns = 1): Promise<void> => {
		for (let i = 0; i < turns; i++) await Promise.resolve(); // nothing here is instant
		log.push(name);
		if (error) throw error;
	};
	const lock: Lock = { [Symbol.asyncDispose]: () => step("unlock") };
	const session: Session = { send: (rows) => step(`send ${rows.length}`, errors.send), close: () => step("close", errors.close, 10) };
	const store: Store = {
		lock: async (name) => {
			await step(`lock ${name}`);
			return lock;
		},
		connect: async () => {
			await step("connect", errors.connect);
			return session;
		},
	};
	return { store, log };
}

test("the session is closed before the lock is released", async () => {
	const { store, log } = fakeStore();
	await exportOrders(["ord_1", "ord_2"], store);
	assert.deepEqual(
		log,
		["lock orders", "connect", "send 2", "close", "unlock"],
		"after the unlock another export may start, so this one's session has to be closed by then",
	);
});

test("the lock is released when the connection cannot be opened", async () => {
	const connect = new Error("connection refused");
	const { store, log } = fakeStore({ connect });
	await assert.rejects(exportOrders(["ord_1"], store), connect);
	assert.deepEqual(log, ["lock orders", "connect", "unlock"], "a lock nobody releases stops every later export");
});

test("both are released when sending fails, and the error arrives", async () => {
	const send = new Error("order refused");
	const { store, log } = fakeStore({ send });
	await assert.rejects(exportOrders(["ord_1"], store), send);
	assert.deepEqual(log, ["lock orders", "connect", "send 1", "close", "unlock"]);
});

test("an error from closing arrives when everything was sent", async () => {
	const close = new Error("socket already closed");
	const { store, log } = fakeStore({ close });
	const err: unknown = await exportOrders(["ord_1"], store).then(
		() => "nothing",
		(e: unknown) => e,
	);
	assert.deepEqual(log, ["lock orders", "connect", "send 1", "close", "unlock"]);
	assert.ok(err === close, `closing failed with "${close.message}", and the caller got ${String(err)}`);
});

test("when sending and closing both fail, both errors arrive", async () => {
	const send = new Error("order refused");
	const close = new Error("socket already closed");
	const { store, log } = fakeStore({ send, close });
	const err: unknown = await exportOrders(["ord_1"], store).then(
		() => undefined,
		(e: unknown) => e,
	);
	assert.deepEqual(log, ["lock orders", "connect", "send 1", "close", "unlock"], "the lock has to be released even when closing fails");
	assert.ok(
		err instanceof SuppressedError,
		`want a SuppressedError that holds the errors from closing and sending, and the caller got "${String(err)}"`,
	);
	assert.equal(err.error, close);
	assert.equal(err.suppressed, send);
});
