import assert from "node:assert/strict";
import { test } from "node:test";
import { table } from "./report.ts";

test("rows are aligned in columns", () => {
	assert.equal(
		table([
			["GET", 120],
			["POST", 7],
		]),
		"GET       120\nPOST      7",
	);
});
