import assert from "node:assert/strict";
import { test } from "node:test";
import { subtotal } from "./cart.ts";

test("subtotal adds price times quantity for each line", () => {
	const lines = [
		{ sku: "MUG-1", cents: 1250, quantity: 2 },
		{ sku: "TEE-3", cents: 2000, quantity: 1 },
	];
	assert.equal(subtotal(lines), 4500);
});

test("an empty cart costs nothing", () => {
	assert.equal(subtotal([]), 0);
});
