import assert from "node:assert/strict";
import { test } from "node:test";
import { discountCents } from "./discounts.ts";

test("percentage codes", () => {
	assert.equal(discountCents(4000, "WELCOME10"), 400);
	assert.equal(discountCents(4000, "halfoff"), 2000);
});

test("a flat code", () => {
	assert.equal(discountCents(4000, "FLAT5"), 500);
	assert.equal(discountCents(300, "FLAT5"), 300, "a discount of 500 on a cart of 300 would pay the customer to shop");
});

test("unknown codes", () => {
	assert.equal(discountCents(4000, "BOGUS"), 0);
	assert.equal(discountCents(4000, ""), 0);
});
