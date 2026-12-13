import assert from "node:assert/strict";
import { test } from "node:test";
import { createUser } from "./signup_handler.ts";

test("a valid body creates the user", () => {
	assert.deepEqual(createUser({ email: "Ada@Example.com", name: "Ada" }), { status: 201, body: { email: "ada@example.com", name: "Ada" } });
});

test("a bad body is a 400 listing every problem, not a thrown error", () => {
	assert.deepEqual(createUser({ email: "ada", name: "" }), {
		status: 400,
		body: {
			errors: [
				{ path: "email", message: "must be an email address" },
				{ path: "name", message: "must be non-empty" },
			],
		},
	});
});

test("a body that is not an object at all is a 400 too", () => {
	assert.equal(createUser("hello").status, 400);
});
