import assert from "node:assert/strict";
import { test } from "node:test";
import { handleQuote } from "./cart.ts";

const mug = (qty: number) => ({ sku: "MUG-1", unitCents: 1200, qty });

test("a small cart pays shipping and gets no discount", () => {
	assert.deepEqual(handleQuote({ lines: [mug(2)] }), {
		status: 200,
		body: { subtotalCents: 2400, discountCents: 0, shippingCents: 495, totalCents: 2895 },
	});
});

test("ten items or more get 10% off, and a large cart ships free", () => {
	assert.deepEqual(
		handleQuote({ lines: [mug(10)] }),
		{ status: 200, body: { subtotalCents: 12000, discountCents: 1200, shippingCents: 0, totalCents: 10800 } },
		"exactly ten items got no discount",
	);
	assert.deepEqual(handleQuote({ lines: [mug(9), { sku: "PEN-7", unitCents: 99, qty: 3 }] }), {
		status: 200,
		body: { subtotalCents: 11097, discountCents: 1109, shippingCents: 0, totalCents: 9988 },
	});
});

test("shipping is decided after the discount", () => {
	assert.deepEqual(handleQuote({ lines: [{ sku: "PEN-7", unitCents: 540, qty: 10 }] }), {
		status: 200,
		body: { subtotalCents: 5400, discountCents: 540, shippingCents: 495, totalCents: 5355 },
	});
});

test("a bad cart is a 400", () => {
	for (const body of [
		null,
		{},
		{ lines: [] },
		{ lines: [{ sku: "MUG-1", unitCents: 1200, qty: 0 }] },
		{ lines: [{ sku: 7, unitCents: 1, qty: 1 }] },
		{ lines: [null] },
	]) {
		assert.equal(handleQuote(body).status, 400, `${JSON.stringify(body)} should be a 400`);
	}
});
