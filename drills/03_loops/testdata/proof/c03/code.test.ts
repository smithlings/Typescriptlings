import assert from "node:assert/strict";
import { test } from "node:test";
import { fewest } from "./code.ts";

test("a 0 is forgotten unless it comes last", () => {
	assert.equal(fewest([3, 0, 2, 5]), 2);
	assert.equal(fewest([3, 2, 0]), 0);
	assert.equal(fewest([3, 1, 2]), 1);
});
