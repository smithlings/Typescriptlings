import assert from "node:assert/strict";
import { test } from "node:test";
import { User } from "./user.ts";

test("a user serialises without its password hash", () => {
	const json = JSON.stringify({ user: new User("u1", "ada@example.com", "$argon2id$v=19$...") });
	assert.equal(json, '{"user":{"id":"u1","email":"ada@example.com"}}');
});
