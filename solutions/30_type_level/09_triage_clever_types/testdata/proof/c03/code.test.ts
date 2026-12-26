import assert from "node:assert/strict";
import { test } from "node:test";
import { prices, tryOut } from "./code.ts";

test("the price on the page changes too", () => {
	assert.equal(tryOut(1), 401);
	assert.equal(prices.chair, 1);
});
