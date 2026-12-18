import assert from "node:assert/strict";
import { test } from "node:test";
import { type Order, shippingCents } from "./shipping.ts";

const cases: [string, Order, number][] = [
	["free domestic express pays half the fee", { subtotalCents: 6000, zone: "domestic", express: true }, 500],
	["domestic express under 50.00 pays base and fee", { subtotalCents: 4000, zone: "domestic", express: true }, 1500],
	["eu express pays base and the full fee", { subtotalCents: 6000, zone: "eu", express: true }, 2200],
	["free domestic standard is still free", { subtotalCents: 6000, zone: "domestic", express: false }, 0],
];

for (const [name, order, want] of cases) {
	test(name, () => {
		assert.equal(shippingCents(order), want);
	});
}
