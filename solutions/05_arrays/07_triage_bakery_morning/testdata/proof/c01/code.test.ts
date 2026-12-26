import assert from "node:assert/strict";
import { test } from "node:test";
import { ovenList } from "./code.ts";

test("the order for 10:15 stands above the one for 6:30", () => {
	const orders = [
		{ name: "Ada", pickUp: "6:30" },
		{ name: "Ben", pickUp: "10:15" },
	];
	assert.deepEqual(ovenList(orders), ["10:15 Ben", "6:30 Ada"]);
	const padded = orders.map((o) => ({ ...o, pickUp: o.pickUp.padStart(5, "0") }));
	assert.deepEqual(ovenList(padded), ["06:30 Ada", "10:15 Ben"]);
});
