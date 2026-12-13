import assert from "node:assert/strict";
import { test } from "node:test";
import { Inventory } from "./inventory.ts";

test("stock goes up on receive and down on ship", () => {
	const inv = new Inventory();
	inv.receive("MUG-1", 5);
	inv.ship("MUG-1", 2);
	assert.equal(inv.snapshot().get("MUG-1"), 3);
});

test("shipping more than is in stock is refused", () => {
	const inv = new Inventory();
	inv.receive("MUG-1", 1);
	assert.throws(() => inv.ship("MUG-1", 2), RangeError);
});

test("changing a snapshot does not change stock", () => {
	const inv = new Inventory();
	inv.receive("MUG-1", 1);
	inv.snapshot().set("MUG-1", 999);
	assert.equal(inv.snapshot().get("MUG-1"), 1, "snapshot handed out the internal map");
});
