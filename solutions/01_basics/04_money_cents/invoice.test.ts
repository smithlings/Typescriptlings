import assert from "node:assert/strict";
import { test } from "node:test";
import { freeShipping, toCents, total } from "./invoice.ts";

test("totals are exact to the cent", () => {
	assert.equal(total([10, 20]), "$0.30");
	assert.equal(total([1999, 1]), "$20.00");
});

test("an order of exactly the threshold ships free", () => {
	assert.equal(freeShipping([70, 10], 80), true, "70 + 10 cents is exactly 80 cents, but 0.7 + 0.1 dollars is 0.7999..., just under 0.8");
});

test("a typed price becomes whole cents", () => {
	for (const [typed, want] of [
		["19.99", 1999],
		["0.29", 29],
		["4.35", 435],
		[" 1.10 ", 110],
		["5", 500],
	] as const) {
		const got = toCents(typed);
		assert.equal(got, want, `toCents(${JSON.stringify(typed)}) gave ${got}, and it should give ${want}`);
	}
});

test("a text that is no price gives no cents", () => {
	for (const typed of ["", "abc", "5 dollars", "1.999", "-1", "0x10"]) {
		const got = toCents(typed);
		assert.equal(got, undefined, `toCents(${JSON.stringify(typed)}) gave ${got}, and it should give undefined`);
	}
});

test("a wholesale order of exactly the threshold ships free too", () => {
	const prices = new Array<number>(1000).fill(9_999_999);
	assert.equal(
		freeShipping(prices, 9_999_999_000),
		true,
		"1000 items of 9999999 cents are exactly 9999999000 cents, which is the threshold",
	);
});

test("an order below the threshold pays for shipping", () => {
	assert.equal(freeShipping([70, 9], 80), false);
	assert.equal(freeShipping([], 1), false);
});
