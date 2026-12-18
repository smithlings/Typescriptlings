import assert from "node:assert/strict";
import { test } from "node:test";
import { type Order, shippingCents } from "./shipping.ts";

const cases: [string, Order, number][] = [
	["domestic under 50.00 pays the base", { subtotalCents: 4999, zone: "domestic", express: false }, 500],
	["domestic from exactly 50.00 ships free", { subtotalCents: 5000, zone: "domestic", express: false }, 0],
	["eu never ships free", { subtotalCents: 9000, zone: "eu", express: false }, 1200],
	["express adds its fee", { subtotalCents: 100, zone: "world", express: true }, 3500],
	["free shipping plus express pays only the fee", { subtotalCents: 7000, zone: "domestic", express: true }, 1000],
];

for (const [name, order, want] of cases) {
	test(name, () => {
		assert.equal(shippingCents(order), want, `${JSON.stringify(order)} costs ${shippingCents(order)}, want ${want}`);
	});
}
