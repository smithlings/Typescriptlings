import assert from "node:assert/strict";
import { test } from "node:test";
import * as report from "./report.ts";

// Stage 3: the same table, pasted into a pull request or a wiki. Pass
// "markdown" as a third argument. Plain text stays the default. The cast
// below lets this file compile before your renderTable takes a format.
const renderTable = report.renderTable as (headers: string[], rows: string[][], format?: string) => string;

test("stage 3: markdown output", () => {
	const got = renderTable(
		["customer", "note"],
		[
			["Ada", "pays by card"],
			["Zoe\u0301", "net 30 | invoiced"],
		],
		"markdown",
	);
	assert.equal(
		got,
		["| customer | note |", "| --- | --- |", "| Ada | pays by card |", "| Zoe\u0301 | net 30 \\| invoiced |"].join("\n"),
		"a | inside a cell must be escaped, or markdown starts a new column there",
	);
});

test("stage 3: plain text is still the default", () => {
	assert.equal(renderTable(["a"], [["b"]]), "a\n-\nb");
	assert.equal(renderTable(["a"], [["b"]], "text"), "a\n-\nb");
});
