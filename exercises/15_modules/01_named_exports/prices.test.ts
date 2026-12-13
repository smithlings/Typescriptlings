import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPrice } from "./prices.ts";

test("prices are formatted from cents", () => {
	assert.equal(formatPrice(1999), "€19.99");
	assert.equal(formatPrice(500, "USD"), "US$5.00");
});
