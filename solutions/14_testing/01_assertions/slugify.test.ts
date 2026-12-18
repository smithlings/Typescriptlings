// A test calls the code with an input you chose and compares the result with
// a value you worked out by hand:
//
//	test("initials are the first letter of each name", () => {
//		assert.equal(initials("Ada Lovelace"), "AL");
//	});
//
// A test that cannot fail checks nothing. The test below passes, and it
// would still pass if slugify broke most of what its doc comment promises.
// The grader plants one bug at a time in a copy of slugify.ts and reruns your
// tests against each copy; every run has to fail.
//
// Done when: your tests of `slugify` fail if it keeps capitals, turns each
// separator into its own dash, leaves a dash at either end, or drops accented
// letters instead of folding them to plain ones.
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
