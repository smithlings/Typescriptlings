import assert from "node:assert/strict";
import { test } from "node:test";
import { boardLine } from "./code.ts";

test("letters fit, and an emoji does not", () => {
	assert.equal(boardLine("Zoë Müller-Lüdenscheidt"), "Zoë Müller-L");
	assert.equal(boardLine("Ada"), "Ada         ");
	const places = (text: string): number => [...new Intl.Segmenter().segment(text)].length;
	assert.equal(places(boardLine("Tigers 🐯")), 11);
	assert.equal(boardLine("The Tigers 🐯").isWellFormed(), false);
});
