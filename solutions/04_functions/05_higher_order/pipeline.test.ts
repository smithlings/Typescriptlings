import assert from "node:assert/strict";
import { test } from "node:test";
import { compose, lower, slug, trim } from "./pipeline.ts";

test("steps run left to right", () => {
	const toSlug = compose(trim, lower, slug);
	assert.equal(toSlug("  Hello World  "), "hello-world", "trim must run before slug, or the spaces become dashes");
});
