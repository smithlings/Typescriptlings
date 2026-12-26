import assert from "node:assert/strict";
import { test } from "node:test";
import { handleQuote, type Line, quoteTotal } from "./cart.ts";

const carts: Line[][] = [
	[{ sku: "MUG-1", unitCents: 1200, qty: 2 }],
	[{ sku: "MUG-1", unitCents: 1250, qty: 10 }],
	[
		{ sku: "PEN-7", unitCents: 540, qty: 9 },
		{ sku: "TEE-3", unitCents: 2000, qty: 1 },
	],
];

test("the re-pricing job gets the same total a quote shows", () => {
	for (const lines of carts) {
		const reply = handleQuote({ lines });
		assert.equal(reply.status, 200);
		assert.equal(quoteTotal(lines), reply.status === 200 ? reply.body.totalCents : Number.NaN);
	}
});

test("re-pricing after a price rise gives the new total", () => {
	assert.equal(quoteTotal([{ sku: "MUG-1", unitCents: 1300, qty: 10 }]), 11700);
	assert.equal(quoteTotal([{ sku: "MUG-1", unitCents: 1300, qty: 2 }]), 3095);
});
