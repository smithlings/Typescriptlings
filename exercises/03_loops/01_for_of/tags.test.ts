import assert from "node:assert/strict";
import { test } from "node:test";
import { hashtags } from "./tags.ts";

test("every tag gets a hash", () => {
	assert.equal(hashtags(["typescript", "node"]), "#typescript #node", "for...in gives indexes, for...of gives values");
});
