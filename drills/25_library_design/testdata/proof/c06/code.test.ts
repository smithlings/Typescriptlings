import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "./code.ts";

test("the same call writes another file, and a reader of commas sees one field", () => {
	const text = toCsv([["Ana", "York"]]);
	assert.equal(text, "Ana;York");
	assert.equal(text.split(",").length, 1);
	assert.equal(toCsv([["Ana", "York"]], { separator: "," }), "Ana,York");
});
