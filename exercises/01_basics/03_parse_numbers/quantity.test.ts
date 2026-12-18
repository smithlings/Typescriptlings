import assert from "node:assert/strict";
import { test } from "node:test";
import { parseQuantity } from "./quantity.ts";

test("whole numbers are accepted, with spaces around them", () => {
	assert.equal(parseQuantity("3"), 3);
	assert.equal(parseQuantity(" 12 "), 12);
});

test("anything that is not entirely a positive whole number is rejected", () => {
	for (const input of ["3abc", "12px", "", "   ", "0", "-2", "1.5", "abc"]) {
		assert.equal(
			parseQuantity(input),
			undefined,
			`parseQuantity(${JSON.stringify(input)}) should be undefined. parseInt reads digits up to the first character that is not one and returns what it has, so "12px" is 12 and "1.5" is 1; it only gives NaN when there is no digit at the start`,
		);
	}
});
