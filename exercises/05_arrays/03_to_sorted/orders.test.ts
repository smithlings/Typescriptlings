import assert from "node:assert/strict";
import { test } from "node:test";
import { idsBackwards, newestFirst, type Order, without } from "./orders.ts";

const three = (): Order[] => [
	{ id: "a", placedAt: 1 },
	{ id: "b", placedAt: 3 },
	{ id: "c", placedAt: 2 },
];
const ids = (orders: readonly Order[]): string => orders.map((o) => o.id).join(" ");

test("the newest orders come first", () => {
	assert.equal(ids(newestFirst(three(), 2)), "b c");
});

test("one order is left out", () => {
	assert.equal(ids(without(three(), "a")), "b c");
	assert.equal(ids(without(three(), "x")), "a b c", "no order has the id x, so all of them stay");
});

test("the ids come out backwards", () => {
	assert.deepEqual(idsBackwards(three()), ["c", "b", "a"]);
});

for (const [name, call] of [
	["newestFirst", (orders: Order[]) => newestFirst(orders, 1)],
	["without", (orders: Order[]) => without(orders, "a")],
	["idsBackwards", (orders: Order[]) => idsBackwards(orders)],
] as const) {
	test(`${name} leaves the caller's array as it was`, () => {
		const orders = three();
		call(orders);
		assert.equal(ids(orders), "a b c", `the caller had the orders a b c, and has these after calling ${name}`);
	});
}
