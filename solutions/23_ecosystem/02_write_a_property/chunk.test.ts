// This time you write the property. The test is the exercise: the grader
// runs your test file against three broken copies of chunk, and each one
// must make your tests fail.
//
// The example test below passes against all three. A property does better:
// describe what must be true of chunk(items, size) for any items and any
// size, and let fast-check find the inputs.
//
//	import fc from "fast-check";
//	fc.assert(fc.property(fc.array(fc.integer()), fc.integer({ min: 1, max: 10 }), (items, size) => {
//		const chunks = chunk(items, size);
//		// assert something that must hold for every items and size
//	}));
//
// Good properties for a splitter: putting the pieces back together gives the
// input; no piece is empty; no piece is longer than size.
//
// TODO:
//  1. Write the property test, with the assertions that catch every broken
//     copy. The grader names the bug each time a copy survives.
import assert from "node:assert/strict";
import { test } from "node:test";
import fc from "fast-check";
import { chunk } from "./chunk.ts";

test("chunk splits an array into pieces of size", () => {
	assert.deepEqual(chunk([1, 2, 3, 4], 2), [
		[1, 2],
		[3, 4],
	]);
});

test("chunks put back together give the input, and each holds 1 to size items", () => {
	fc.assert(
		fc.property(fc.array(fc.integer()), fc.integer({ min: 1, max: 10 }), (items, size) => {
			const chunks = chunk(items, size);
			assert.deepEqual(chunks.flat(), items);
			for (const piece of chunks) {
				assert.ok(piece.length >= 1 && piece.length <= size, `a chunk of ${piece.length} with size ${size}`);
			}
		}),
	);
});
