import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { type Order, saveOrder } from "./orders.ts";

function open(t: TestContext): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE order_lines (order_id TEXT NOT NULL, sku TEXT NOT NULL, cents INTEGER NOT NULL)");
	return db;
}

function stored(db: DatabaseSync, orderId: string): string[] {
	return db
		.prepare("SELECT sku FROM order_lines WHERE order_id = ? ORDER BY rowid")
		.all(orderId)
		.map((row) => String(row.sku));
}

test("a small order is stored with one shipping line", (t) => {
	const db = open(t);
	const order: Order = { id: "ord_1", lines: [{ sku: "MUG-1", cents: 1200 }] };
	assert.deepEqual(
		saveOrder(db, order).map((l) => l.sku),
		["MUG-1", "SHIPPING"],
	);
	assert.deepEqual(stored(db, "ord_1"), ["MUG-1", "SHIPPING"]);
});

test("an order of 50.00 or more ships free", (t) => {
	const db = open(t);
	saveOrder(db, { id: "ord_2", lines: [{ sku: "LAMP-2", cents: 5000 }] });
	assert.deepEqual(stored(db, "ord_2"), ["LAMP-2"]);
});

test("the order passed in is left as it was", (t) => {
	const db = open(t);
	const order: Order = { id: "ord_3", lines: [{ sku: "MUG-1", cents: 1200 }] };
	saveOrder(db, order);
	assert.deepEqual(order.lines, [{ sku: "MUG-1", cents: 1200 }], "after saving, the caller's order lists a shipping line it never added");
});

test("saving the same order again after a lost connection still stores one shipping line", (t) => {
	const db = open(t);
	const order: Order = { id: "ord_4", lines: [{ sku: "TEE-3", cents: 2000 }] };
	saveOrder(db, order);
	saveOrder(db, order);
	assert.deepEqual(stored(db, "ord_4"), ["TEE-3", "SHIPPING"], "the second save stored the shipping line twice");
});
