import assert from "node:assert/strict";
import { test } from "node:test";
import { totalCents } from "./cart_total.ts";

test("item prices are added", () => {
	assert.equal(totalCents([{ cents: 250 }, { cents: 100 }]), 350);
});

test("an empty cart totals 0 instead of throwing", () => {
	assert.equal(totalCents([]), 0);
});
