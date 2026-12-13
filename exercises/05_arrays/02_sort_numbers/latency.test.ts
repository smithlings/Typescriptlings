import assert from "node:assert/strict";
import { test } from "node:test";
import { p50 } from "./latency.ts";

test("the median is found by numeric order", () => {
	assert.equal(p50([120, 9, 1000, 85, 30]), 85, 'sort() with no comparator compares "1000" < "120" < "30" as strings');
});

test("no samples have no median", () => {
	assert.equal(p50([]), undefined);
});
