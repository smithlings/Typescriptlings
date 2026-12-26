import assert from "node:assert/strict";
import { test } from "node:test";
import { signUp } from "./code.ts";

test("the server has the rule of the document", () => {
	assert.equal(signUp({ item: "x".repeat(40) }), 201);
	assert.equal(signUp({ item: "x".repeat(41) }), 400);
	assert.equal(signUp({}), 400);
});
