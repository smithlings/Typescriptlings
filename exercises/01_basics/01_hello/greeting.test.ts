import assert from "node:assert/strict";
import { test } from "node:test";
import { greet } from "./greeting.ts";

test("greet puts the name into the greeting", () => {
	assert.equal(greet("Ada"), "Hello, Ada!", "the name was not filled in: the placeholder came out as literal text");
	assert.equal(greet("Grace Hopper"), "Hello, Grace Hopper!");
});
