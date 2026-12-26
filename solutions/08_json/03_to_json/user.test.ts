import assert from "node:assert/strict";
import { test } from "node:test";
import { User } from "./user.ts";

test("a user serialises without its password hash", () => {
	const json = JSON.stringify({ user: new User("u1", "ada@example.com", "$argon2id$v=19$...") });
	assert.equal(json, '{"user":{"id":"u1","email":"ada@example.com"}}');
});

test("a user is safe at the top level and inside an array", () => {
	const user = new User("u2", "grace@example.com", "$argon2id$v=19$...");
	assert.equal(JSON.stringify(user), '{"id":"u2","email":"grace@example.com"}');
	assert.equal(JSON.stringify([user]), '[{"id":"u2","email":"grace@example.com"}]');
});
