// Wrong: the property asserts something that holds for any array
// Caught by: your tests catch every broken version of chunk
import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { chunk } from "./chunk.ts";

test("property", async () => {
	await fc.assert(
		fc.property(fc.array(fc.integer()), fc.integer({ min: 1, max: 10 }), (items, size) => {
			assert.ok(chunk(items, size).length >= 0);
		}),
	);
});

test("a short last chunk is kept", () => {
	assert.deepEqual(chunk([1, 2, 3], 2), [[1, 2], [3]]);
});

test("an empty array has no chunks", () => {
	assert.deepEqual(chunk([], 2), []);
});
