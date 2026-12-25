import assert from "node:assert/strict";
import { test } from "node:test";
import { preview } from "./preview.ts";

test("short text is left alone", () => {
	assert.equal(preview("ship it", 10), "ship it");
});

test("long text is cut and ends in an ellipsis", () => {
	assert.equal(preview("deployed to production", 9), "deployed…");
});

test("emoji count as one character each", () => {
	assert.equal(preview("👍👍👍", 3), "👍👍👍", '"👍👍👍" is three characters, though its length is 6');
});

test("an emoji is never cut in half", () => {
	assert.equal(
		preview("hi 👨‍👩‍👧 family", 5),
		"hi 👨‍👩‍👧…",
		"a reader sees one family. In the text it is three people joined by invisible signs, and it was cut between them",
	);
});
