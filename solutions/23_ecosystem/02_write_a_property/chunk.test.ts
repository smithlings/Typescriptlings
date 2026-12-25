// This time you write the property. The test is the exercise: the grader
// runs your test file against four broken copies of chunk, and each one
// must make your tests fail. The example test below passes against all
// four, because each bug hides in an input nobody thought to write down.
//
// A property describes what must be true for any input, and fast-check
// finds the inputs:
//
//	test("dedupe adds no names", async () => {
//		await fc.assert(fc.property(fc.array(fc.string()), (names) => {
//			assert.equal(dedupe(names).length <= names.length, true);
//		}));
//	});
//
// `fc.assert` returns a promise. Without the `await`, the test counts as
// passed before the property is done.
//
// fc comes from `import * as fc from "fast-check"`. A property can take several
// inputs: fc.property(a, b, (x, y) => ...), with a generator for each.
//
// Ask what must hold for every result of a splitter, whatever the items and
// the size.
//
// Done when: your tests in this file pass against `chunk` and fail against
// each broken copy of it in mutants/. The last copy is wrong only for inputs
// that fast-check generates, so examples alone do not catch it.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { chunk } from "./chunk.ts";

test("chunk splits an array into pieces of size", () => {
	assert.deepEqual(chunk([1, 2, 3, 4], 2), [
		[1, 2],
		[3, 4],
	]);
});

test("chunks put back together give the input, and each holds 1 to size items", async () => {
	await fc.assert(
		fc.property(fc.array(fc.integer()), fc.integer({ min: 1, max: 10 }), (items, size) => {
			const chunks = chunk(items, size);
			assert.deepEqual(chunks.flat(), items);
			for (const piece of chunks) {
				assert.ok(piece.length >= 1 && piece.length <= size, `a chunk of ${piece.length} with size ${size}`);
			}
		}),
	);
});
