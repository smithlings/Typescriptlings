import assert from "node:assert/strict";
import { test } from "node:test";
import { TagIndex } from "./tags.ts";

function build(): TagIndex {
	const index = new TagIndex();
	index.add({ id: "p1", tags: ["Node.js", "testing"] });
	index.add({ id: "p2", tags: ["nodejs", "C++"] });
	index.add({ id: "p3", tags: ["node.js", "c++20"] });
	return index;
}

test("a tag lists every post that has it, whatever the case", () => {
	assert.deepEqual([...build().posts("NODE.JS")], ["p1", "p3"], "a later post replaced the earlier ones");
});

test("suggestions match the typed prefix literally", () => {
	assert.deepEqual(build().suggest("node.", 5), ["node.js"]);
	assert.deepEqual(build().suggest("c++", 5), ["c++", "c++20"]);
});

test("suggestions stop at the limit", () => {
	assert.deepEqual(build().suggest("", 2), ["node.js", "testing"]);
});
