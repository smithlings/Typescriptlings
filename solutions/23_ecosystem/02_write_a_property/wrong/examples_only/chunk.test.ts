// Wrong: two examples written after reading the mutants, and no property
// Caught by: your tests catch every broken version of chunk
import assert from "node:assert/strict";
import { test } from "node:test";
import { chunk } from "./chunk.ts";

test("a short last chunk is kept", () => {
	assert.deepEqual(chunk([1, 2, 3], 2), [[1, 2], [3]]);
});

test("an empty array has no chunks", () => {
	assert.deepEqual(chunk([], 2), []);
});
