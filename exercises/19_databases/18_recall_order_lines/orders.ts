// I AM NOT DONE

// The checkout saves an order and its lines in one transaction. Orders
// under 50.00 get a shipping line of 4.95, stored like any other line. The
// checkout page calls saveOrder and then shows the order it passed in, and
// after a lost connection it calls saveOrder again with the same order;
// saving replaces the lines stored before.
//
// Support reports carts that show shipping twice. An idea from an earlier
// chapter is wrong in this code.
//
// Done when: `saveOrder` stores the lines of the `Order` plus one shipping
// line when the total is under 5000 cents, returns the stored lines, and
// leaves the order it was given as it was, however often it is saved.
import type { DatabaseSync } from "node:sqlite";

export interface Line {
	sku: string;
	cents: number;
}

export interface Order {
	id: string;
	lines: Line[];
}

const SHIPPING: Line = { sku: "SHIPPING", cents: 495 };
const FREE_SHIPPING_FROM = 5000;

export function saveOrder(db: DatabaseSync, order: Order): Line[] {
	const lines = order.lines;
	const total = lines.reduce((sum, line) => sum + line.cents, 0);
	if (total < FREE_SHIPPING_FROM) lines.push(SHIPPING);

	db.exec("BEGIN");
	try {
		db.prepare("DELETE FROM order_lines WHERE order_id = ?").run(order.id);
		const insert = db.prepare("INSERT INTO order_lines (order_id, sku, cents) VALUES (?, ?, ?)");
		for (const line of lines) insert.run(order.id, line.sku, line.cents);
		db.exec("COMMIT");
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
	return lines;
}
