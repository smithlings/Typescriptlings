import assert from "node:assert/strict";
import { test } from "node:test";
import { greet } from "./greeting.ts";

test("greet puts the name into the greeting", () => {
	assert.equal(greet("Ada"), "Hello, Ada!", "only a template literal, in backticks, fills in the name");
});
