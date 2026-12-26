import assert from "node:assert/strict";
import { test } from "node:test";
import { isUnbroken } from "./code.ts";

test("a complete row counts as broken once it passes seat 9", () => {
	assert.equal(isUnbroken([3, 1, 2]), true);
	assert.equal(isUnbroken([8, 9, 10, 11]), false);
});
