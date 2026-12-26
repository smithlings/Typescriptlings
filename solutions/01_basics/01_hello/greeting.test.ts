import assert from "node:assert/strict";
import { test } from "node:test";
import { greet } from "./greeting.ts";

test("greet puts the name into the greeting", () => {
	const got = greet("Ada");
	assert.ok(!got.includes("${"), `the name was not filled in: greet("Ada") gave ${JSON.stringify(got)}`);
	assert.equal(got, "Hello, Ada!");
	assert.equal(greet("Grace Hopper"), "Hello, Grace Hopper!");
});
