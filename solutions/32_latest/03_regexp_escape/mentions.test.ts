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

test("every character that is special in a regex is matched as itself", () => {
	for (const term of ["(", ")", "[", "]", "{", "}", "*", "?", "^", "\\", "/", "a|b", "[x]", "\\d", "^a"]) {
		let got: unknown;
		try {
			got = mentions(`7 a b ${term} x`, term);
		} catch (err) {
			got = String(err);
		}
		assert.equal(got, 1, `${JSON.stringify(term)} appears once in the text, and mentions gave ${got}`);
	}
});

test("an empty term matches nothing", () => {
	assert.equal(mentions("anything", ""), 0);
});
