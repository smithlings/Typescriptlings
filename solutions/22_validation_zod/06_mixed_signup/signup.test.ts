import assert from "node:assert/strict";
import { test } from "node:test";
import { signup } from "./signup.ts";

test("a valid form signs up, with the email lowercased", () => {
	assert.deepEqual(signup({ email: "Ada@Example.com", password: "correct horse", confirmPassword: "correct horse" }), {
		ok: true,
		value: { email: "ada@example.com" },
	});
});

test("field problems come back keyed by field", () => {
	assert.deepEqual(signup({ email: "ada", password: "short", confirmPassword: "short" }), {
		ok: false,
		error: { email: ["Invalid email address"], password: ["Use 8 or more characters"] },
	});
});

test("a mismatched confirmation is reported on confirmPassword", () => {
	assert.deepEqual(signup({ email: "ada@example.com", password: "correct horse", confirmPassword: "correct hose" }), {
		ok: false,
		error: { confirmPassword: ["Passwords must match"] },
	});
});
