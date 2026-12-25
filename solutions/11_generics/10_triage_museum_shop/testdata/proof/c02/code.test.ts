import assert from "node:assert/strict";
import { test } from "node:test";
import { namesOf, OPENS, openAt } from "./code.ts";

test("the rooms are those of the table", () => {
	assert.deepEqual(openAt(8), []);
	assert.deepEqual(openAt(10), ["shop", "cafe"]);
	assert.deepEqual(openAt(13), ["shop", "cafe", "archive"]);
	assert.deepEqual(namesOf(OPENS), Object.keys(OPENS));
});
