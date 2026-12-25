import assert from "node:assert/strict";
import { test } from "node:test";
import { isComplete } from "./code.ts";

test("quarters add up exactly, in any order", () => {
	assert.equal(isComplete([0.25, 1.75, 0.5, 3.25, 2.25]), true);
	assert.equal(isComplete(Array.from({ length: 32 }, () => 0.25)), true);
	assert.equal(isComplete([0.25, 1.75, 0.5, 3.25, 2]), false);
	for (let a = 0; a <= 32; a++) for (let b = 0; a + b <= 32; b++) assert.equal(isComplete([a / 4, b / 4, (32 - a - b) / 4]), true);
});
