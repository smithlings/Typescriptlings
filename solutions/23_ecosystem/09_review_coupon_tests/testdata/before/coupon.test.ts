import assert from "node:assert/strict";
import { test } from "node:test";
import { priceWith } from "./coupon.ts";

const spring = { percent: 25, minimum: 2_000, atMost: 5_000 };

test("a quarter off, rounded down to a whole cent", () => {
	assert.equal(priceWith([{ cents: 1_999, count: 2 }], spring), 2_999);
	assert.equal(priceWith([{ cents: 90_000, count: 1 }], spring), 85_000);
});

test("the coupon counts from the minimum on", () => {
	assert.equal(priceWith([{ cents: 1_999, count: 1 }], spring), 1_999);
	assert.equal(priceWith([{ cents: 1_000, count: 2 }], spring), 1_500);
});

test("an empty basket costs nothing, and 100% off is a gift", () => {
	assert.equal(priceWith([], spring), 0);
	assert.equal(priceWith([{ cents: 2_400, count: 1 }], { ...spring, percent: 100 }), 0);
});
