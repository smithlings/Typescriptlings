import assert from "node:assert/strict";
import { test } from "node:test";
import { renderTable } from "./report.ts";

// Stage 2: customers from the new markets. Names arrive the way people
// typed them, and a reader counts what they see on screen, not code units.

test("stage 2: accents written as a letter plus a combining mark", () => {
	const zoe = "Zoe\u0301"; // shows as 3 characters
	const got = renderTable(
		["name", "city"],
		[
			[zoe, "Paris"],
			["Ada", "London"],
		],
	);
	assert.equal(
		got,
		["name  city", "----  ------", `${zoe}   Paris`, "Ada   London"].join("\n"),
		"Zoe\u0301 is 3 characters on screen but 4 UTF-16 code units, so its row came out one column off",
	);
});

test("stage 2: emoji and flags count as one character each", () => {
	const got = renderTable(
		["city", "orders"],
		[
			["\u{1F1E9}\u{1F1EA} Berlin", "7"],
			["Oslo", "2"],
		],
	);
	assert.equal(
		got,
		["city      orders", "--------  ------", "\u{1F1E9}\u{1F1EA} Berlin  7", "Oslo      2"].join("\n"),
		"a flag is one character to a reader and 4 UTF-16 code units to .length",
	);
});
