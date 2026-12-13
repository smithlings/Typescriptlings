import assert from "node:assert/strict";
import { test } from "node:test";
import { mentions } from "./mentions.ts";

test("plain words are counted, ignoring case", () => {
	assert.equal(mentions("Node and node and NODE", "node"), 3);
});

test("terms with regex characters match only themselves", () => {
	assert.equal(mentions("version 1.5 and 105", "1.5"), 1, '"." matched any character');
	assert.equal(mentions("C++ and c++20", "c++"), 2);
	assert.equal(mentions("costs $5 or $50", "$5"), 2);
});

test("an empty term matches nothing", () => {
	assert.equal(mentions("anything", ""), 0);
});
