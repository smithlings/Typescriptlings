import assert from "node:assert/strict";
import { test } from "node:test";
import { freeShipping, total } from "./invoice.ts";

test("totals are exact to the cent", () => {
	assert.equal(total([10, 20]), "$0.30");
	assert.equal(total([1999, 1]), "$20.00");
});

test("an order of exactly the threshold ships free", () => {
	assert.equal(freeShipping([70, 10], 80), true, "70 + 10 cents is exactly 80 cents, but 0.7 + 0.1 dollars is 0.7999..., just under 0.8");
});

test("an order below the threshold pays for shipping", () => {
	assert.equal(freeShipping([70, 9], 80), false);
	assert.equal(freeShipping([], 1), false);
});
