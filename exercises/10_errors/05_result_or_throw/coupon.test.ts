import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCoupon, type Coupon } from "./coupon.ts";

const coupons = new Map<string, Coupon>([
	["WELCOME10", { code: "WELCOME10", percentOff: 10, expiresAt: 2_000 }],
	["BROKEN", { code: "BROKEN", percentOff: 150, expiresAt: 2_000 }],
]);

test("a valid coupon takes its percentage off", () => {
	assert.deepEqual(applyCoupon(coupons, "welcome10", 5000, 1_000), { ok: true, value: 4500 });
});

test("unknown and expired codes come back as values the page can show", () => {
	assert.deepEqual(applyCoupon(coupons, "NOPE", 5000, 1_000), { ok: false, error: "unknown" });
	assert.deepEqual(applyCoupon(coupons, "WELCOME10", 5000, 3_000), { ok: false, error: "expired" });
});

test("a coupon misconfigured in the data is a bug and throws", () => {
	assert.throws(() => applyCoupon(coupons, "BROKEN", 5000, 1_000), RangeError);
});
