import assert from "node:assert/strict";
import { test } from "node:test";
import { hashtags } from "./tags.ts";

test("every tag gets a hash", () => {
	assert.equal(
		hashtags(["typescript", "node"]),
		"#typescript #node",
		'for...in over an array walks its property names, the indexes "0" and "1" as strings, not the tags',
	);
	assert.equal(hashtags(["release"]), "#release");
	assert.equal(hashtags([]), "");
});
