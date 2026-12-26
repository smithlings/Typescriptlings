import assert from "node:assert/strict";
import { test } from "node:test";
import { discountCents } from "./discounts.ts";

test("SPRING is 15 percent, at most 2000", () => {
	assert.equal(discountCents(4000, "SPRING"), 600);
	assert.equal(discountCents(20000, "spring"), 2000);
});

test("the old codes are unchanged", () => {
	assert.equal(discountCents(4000, "WELCOME10"), 400);
	assert.equal(discountCents(300, "FLAT5"), 300);
	assert.equal(discountCents(4000, "HALFOFF"), 2000);
	assert.equal(discountCents(4000, "BOGUS"), 0);
});
