import assert from "node:assert/strict";
import { test } from "node:test";
import { wordCounts } from "./word_count.ts";

test("each word is counted", () => {
	assert.deepEqual(
		[...wordCounts("the cat saw the dog")],
		[
			["the", 2],
			["cat", 1],
			["saw", 1],
			["dog", 1],
		],
	);
});

test("words that are also Object.prototype keys are counted like any other", () => {
	const counts = wordCounts("constructor toString constructor");
	assert.equal(counts.get("constructor"), 2);
	assert.equal(counts.get("tostring"), 1);
});
