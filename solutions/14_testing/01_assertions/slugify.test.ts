// A test calls the code with an input you chose and compares the result with
// a value you worked out by hand:
//
//	test("a title with punctuation becomes dashes", () => {
//		assert.equal(slugify("Ship it!"), "ship-it");
//	});
//
// The test below passes, and it would still pass if slugify forgot to
// lowercase, or left a dash at the end. A test that cannot fail checks
// nothing. Read slugify's doc comment and test each thing it promises.
//
// TODO:
//  1. Add tests for each rule: lowercase, runs of punctuation and spaces
//     become one dash, no dash at either end, accents folded ("é" to "e").
//  2. Run the exercise. The grader names any planted bug that your tests
//     let through.
import assert from "node:assert/strict";
import { test } from "node:test";
import { slugify } from "./slugify.ts";

test("a plain lowercase word is its own slug", () => {
	assert.equal(slugify("hello"), "hello");
});

test("capitals become lowercase", () => {
	assert.equal(slugify("Hello World"), "hello-world");
});

test("a run of punctuation and spaces becomes one dash", () => {
	assert.equal(slugify("Ship it,  now!"), "ship-it-now");
});

test("no dash is left at either end", () => {
	assert.equal(slugify("  -- Draft --  "), "draft");
});

test("accented letters fold to their plain form", () => {
	assert.equal(slugify("Café Crème"), "cafe-creme");
});
