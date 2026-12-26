import assert from "node:assert/strict";
import { test } from "node:test";
import { parseQuantity } from "./quantity.ts";

test("whole numbers are accepted, with spaces around them", () => {
	assert.equal(parseQuantity("3"), 3);
	assert.equal(parseQuantity(" 12 "), 12);
});

test("anything that is not entirely a positive whole number is rejected", () => {
	for (const input of ["3abc", "12px", "", "   ", "0", "-2", "1.5", "abc", "0x10", "1e2"]) {
		const got = parseQuantity(input);
		assert.equal(got, undefined, `parseQuantity(${JSON.stringify(input)}) gave ${got}, and it should give undefined`);
	}
});
