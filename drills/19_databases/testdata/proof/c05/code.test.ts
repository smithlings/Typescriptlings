import assert from "node:assert/strict";
import { test } from "node:test";
import { nextThree } from "./code.ts";

test("Friday in January comes before Wednesday in December", () => {
	const wednesday = new Date(2026, 11, 30, 20);
	const monday = new Date(2027, 0, 4, 20);
	const friday = new Date(2027, 0, 8, 20);
	const laterFriday = new Date(2027, 1, 5, 20);
	assert.deepEqual(nextThree([wednesday, monday, friday, laterFriday]), [laterFriday, friday, monday]);
	assert.ok(wednesday < monday);
});
