import assert from "node:assert/strict";
import { test } from "node:test";
import { newestFirst } from "./orders.ts";

test("the newest orders come first", () => {
	const orders = [
		{ id: "a", placedAt: 1 },
		{ id: "b", placedAt: 3 },
		{ id: "c", placedAt: 2 },
	];
	assert.deepEqual(
		newestFirst(orders, 2).map((o) => o.id),
		["b", "c"],
	);
});

test("the caller's array keeps its order", () => {
	const orders = [
		{ id: "a", placedAt: 1 },
		{ id: "b", placedAt: 3 },
	];
	newestFirst(orders, 1);
	assert.deepEqual(
		orders.map((o) => o.id),
		["a", "b"],
		"the caller's array was reordered: sort() sorts in place and returns the same array",
	);
});
