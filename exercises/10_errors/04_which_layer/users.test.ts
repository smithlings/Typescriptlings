import assert from "node:assert/strict";
import { test } from "node:test";
import { getUserHandler, type Logger, UserRepository, UserService, type UserStore } from "./users.ts";

function setup(store: UserStore): { logged: unknown[]; call: (id: string) => { status: number; body: unknown } } {
	const logged: unknown[] = [];
	const log: Logger = { error: (_msg, err) => logged.push(err) };
	const service = new UserService(new UserRepository(store));
	return { logged, call: (id) => getUserHandler(service, log, id) };
}

test("a user that exists is returned", () => {
	const { call } = setup({ get: (id) => (id === "u1" ? { id, name: "Ada" } : undefined) });
	assert.deepEqual(call("u1"), { status: 200, body: { name: "Ada" } });
});

test("a missing user is a 404 and is not logged", () => {
	const { call, logged } = setup({ get: () => undefined });
	assert.equal(call("u2").status, 404);
	assert.equal(logged.length, 0, "a missing user is normal, not an error to log");
});

test("a broken store is a 500, logged once, not a 404", () => {
	const outage = new Error("connection refused");
	const { call, logged } = setup({
		get: () => {
			throw outage;
		},
	});
	assert.equal(call("u1").status, 500, "the service turned an outage into 'not found'");
	assert.deepEqual(logged, [outage], "log the original error exactly once, at the edge");
});
