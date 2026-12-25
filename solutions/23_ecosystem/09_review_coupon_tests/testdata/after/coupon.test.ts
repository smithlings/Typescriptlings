import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { type Coupon, discount, priceWith, total } from "./coupon.ts";

/** Any basket: plants, pots and seeds. */
const baskets = fc.array(
	fc.record({
		cents: fc.integer({ min: 50, max: 900 }),
		count: fc.integer({ min: 1, max: 3 }),
	}),
	{ minLength: 1, maxLength: 4 },
);

/** Any coupon that the office can enter. */
const coupons: fc.Arbitrary<Coupon> = fc.record({
	percent: fc.integer({ min: 1, max: 99 }),
	minimum: fc.integer({ min: 10_000, max: 50_000 }),
	atMost: fc.integer({ min: 100, max: 5_000 }),
});

test("the price is right for any basket and any coupon", async () => {
	await fc.assert(
		fc.property(baskets, coupons, (lines, coupon) => {
			const cents = total(lines);
			assert.equal(priceWith(lines, coupon), cents - discount(cents, coupon));
		}),
	);
});

test("from the minimum on, the coupon takes something off", async () => {
	await fc.assert(
		fc.property(baskets, coupons, (lines, coupon) => {
			if (total(lines) < coupon.minimum) return;
			assert.ok(priceWith(lines, coupon) < total(lines));
		}),
	);
});

test("a price is a whole number of cents, and never more than without the coupon", async () => {
	await fc.assert(
		fc.property(baskets, coupons, (lines, coupon) => {
			const price = priceWith(lines, { ...coupon, minimum: 0 });
			assert.ok(Number.isInteger(price), `${price} is not a whole number of cents`);
			assert.ok(price >= 0 && price <= total(lines));
		}),
	);
});

test("a coupon never takes off more than its percentage", async () => {
	await fc.assert(
		fc.property(baskets, coupons, (lines, coupon) => {
			const off = total(lines) - priceWith(lines, { ...coupon, minimum: 0 });
			assert.ok(off * 100 <= total(lines) * coupon.percent);
		}),
		// The fern of 12 May: 25% of 19.99 took off a cent too much.
		{ examples: [[[{ cents: 1_999, count: 1 }], { percent: 25, minimum: 0, atMost: 5_000 }]] },
	);
});
