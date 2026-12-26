import assert from "node:assert/strict";
import { test } from "node:test";
import { problems } from "./signup.ts";

const valid = { username: "ada", email: "ada@example.com", age: 36, website: "https://example.com" };

test("a valid signup has no problems", () => {
	assert.deepEqual(problems(valid), []);
});

test("usernames must be 3 to 20 characters", () => {
	assert.deepEqual(problems({ ...valid, username: "ab" }), ["username"]);
	assert.deepEqual(problems({ ...valid, username: "a".repeat(21) }), ["username"]);
});

test("age must be a whole number from 13 to 130", () => {
	for (const age of [12, 12.5, 131]) {
		assert.deepEqual(problems({ ...valid, age }), ["age"], `age ${age} should be refused`);
	}
});

test("a website must be http or https, so it is safe to link to", () => {
	assert.deepEqual(problems({ ...valid, website: "javascript:alert(1)" }), ["website"]);
	assert.deepEqual(problems({ ...valid, website: "mailto:ada@example.com" }), ["website"]);
});
