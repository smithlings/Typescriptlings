// Wrong: good examples, next to a property that calls chunk and checks nothing about the result
// Caught by: your tests catch every broken version of chunk
import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { chunk } from "./chunk.ts";

test("property", async () => {
	await fc.assert(
		fc.property(fc.array(fc.integer()), fc.integer({ min: 1, max: 10 }), (items, size) => {
			chunk(items, size);
		}),
	);
});

test("a short last chunk is kept", () => {
	assert.deepEqual(chunk([1, 2, 3], 2), [[1, 2], [3]]);
});

test("an empty array has no chunks", () => {
	assert.deepEqual(chunk([], 2), []);
});
