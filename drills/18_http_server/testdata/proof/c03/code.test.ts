import assert from "node:assert/strict";
import { test } from "node:test";
import { areTags } from "./code.ts";

const time = (letters: number): number => {
	const start = performance.now();
	assert.equal(areTags(`${"a".repeat(letters)}!`), false);
	return performance.now() - start;
};

test("each letter doubles the time", () => {
	assert.equal(areTags("quick, one-pot"), true);
	time(10);
	const short = time(16);
	// Eight letters more: 256 times the work, measured with a wide margin.
	assert.ok(time(24) > 20 * short);
});
