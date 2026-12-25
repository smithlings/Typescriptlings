import assert from "node:assert/strict";
import { test } from "node:test";
import { compose, lower, type Step, slug, trim } from "./pipeline.ts";

test("steps run left to right", () => {
	const toSlug = compose(trim, lower, slug);
	assert.equal(toSlug("  Hello World  "), "hello-world", "trim must run before slug, or the spaces become dashes");
});

test("any steps can be joined, and each text goes through all of them", () => {
	const cheer: Step = (s) => `${s}!`;
	const twice: Step = (s) => `${s} ${s}`;
	assert.equal(compose(cheer, twice)("ho"), "ho! ho!");
	assert.equal(compose(twice, cheer)("ho"), "ho ho!");
	assert.equal(compose(twice, compose(cheer, cheer), lower)("HEY"), "hey hey!!");
	assert.equal(compose(slug)("rock & roll"), "rock-roll");
});

test("a Step takes a text and returns a text", () => {
	// Never called: only the type check reads it. Each line below the comments must not compile.
	const refused = (): unknown[] => [
		// @ts-expect-error a number is no text
		trim(5),
		// @ts-expect-error the result is a text, and texts have no toFixed
		compose(trim)("a").toFixed,
	];
	assert.equal(typeof refused, "function");
});
