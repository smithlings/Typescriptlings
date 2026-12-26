import assert from "node:assert/strict";
import { test } from "node:test";
import { Inventory } from "./inventory.ts";

const level = (inv: Inventory, sku: string): number | undefined => inv.snapshot().get(sku);

test("stock goes up on receive and down on ship", () => {
	const inv = new Inventory();
	inv.receive("MUG-1", 5);
	inv.ship("MUG-1", 2);
	assert.equal(level(inv, "MUG-1"), 3);
	inv.ship("MUG-1", 3);
	assert.equal(level(inv, "MUG-1") ?? 0, 0, "the last three were shipped");
});

test("shipping more than is in stock is refused", () => {
	const inv = new Inventory();
	inv.receive("MUG-1", 1);
	assert.throws(() => inv.ship("MUG-1", 2), RangeError);
	assert.throws(() => inv.ship("TEE-1", 1), RangeError);
	assert.equal(level(inv, "MUG-1"), 1);
});

test("an inventory starts from a count", () => {
	const inv = Inventory.fromCount(
		new Map([
			["MUG-1", 4],
			["TEE-1", 0],
		]),
	);
	inv.ship("MUG-1", 1);
	assert.equal(level(inv, "MUG-1"), 3);
});

test("changing a snapshot does not change stock", () => {
	const inv = new Inventory();
	inv.receive("MUG-1", 1);
	inv.snapshot().set("MUG-1", 999);
	assert.equal(level(inv, "MUG-1"), 1, "snapshot handed out the internal map");
});

test("the count and the inventory made from it do not change each other", () => {
	const count = new Map([["MUG-1", 4]]);
	const inv = Inventory.fromCount(count);
	count.set("MUG-1", 999);
	assert.equal(level(inv, "MUG-1"), 4, "the caller changed their own map after fromCount, and the stock changed with it");
	inv.ship("MUG-1", 1);
	assert.equal(count.get("MUG-1"), 999, "shipping changed the caller's map");
});

test("a quantity that makes no sense is refused and changes nothing", () => {
	for (const quantity of [-2, 0, 1.5, Number.NaN]) {
		const inv = new Inventory();
		inv.receive("MUG-1", 5);
		assert.throws(() => inv.receive("MUG-1", quantity), RangeError, `receive accepted ${quantity}`);
		assert.throws(() => inv.ship("MUG-1", quantity), RangeError, `ship accepted ${quantity}`);
		assert.equal(level(inv, "MUG-1"), 5, `the stock changed although ${quantity} was refused`);
	}
	for (const quantity of [-2, 1.5, Number.NaN]) {
		assert.throws(() => Inventory.fromCount(new Map([["MUG-1", quantity]])), RangeError, `fromCount accepted ${quantity}`);
	}
});
