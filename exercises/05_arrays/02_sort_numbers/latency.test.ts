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

test("an even number of samples has the lower of the two middle ones as its median", () => {
	assert.equal(p50([40, 9, 100, 20]), 20, "sorted, the samples are 9, 20, 40, 100, and the middle two are 20 and 40");
	assert.equal(p50([10, 9]), 9, "sorted, the samples are 9, 10");
});

test("no samples have no median", () => {
	assert.equal(p50([]), undefined);
});
