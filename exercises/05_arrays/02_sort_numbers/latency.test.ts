import assert from "node:assert/strict";
import { test } from "node:test";
import { p50 } from "./latency.ts";

test("the median is found by numeric order", () => {
	assert.equal(
		p50([120, 9, 1000, 85, 30]),
		85,
		'got the wrong median: with no comparator, sorting turns numbers into strings and compares them as text, so "1000" < "120" < "30" < "85" < "9"',
	);
	assert.equal(p50([2, 10, 1]), 2);
});

test("no samples have no median", () => {
	assert.equal(p50([]), undefined);
});
