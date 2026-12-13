import assert from "node:assert/strict";
import { test } from "node:test";
import { tagFor } from "./consumer.ts";

test("labels become tags", () => {
	assert.equal(tagFor("Release Notes"), "#release-notes");
});
