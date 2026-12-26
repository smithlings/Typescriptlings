// Wrong: two refunds of the same amount can fall into one second; only the id tells a repeat
// Caught by: two refunds of the same amount are two refunds
import type { DatabaseSync } from "node:sqlite";

export interface PaymentEvent {
	/** The same when the provider sends the event again. */
	id: string;
	orderId: string;
	type: "failed" | "paid" | "refunded";
	amountCents: number;
	/** When it happened, in whole seconds. */
	createdAt: number;
}

export interface OrderPage {
	orderId: string;
	totalCents: number;
	status: "open" | "failed" | "paid" | "refunded";
	refundedCents: number;
}

export class Payments {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, total_cents INTEGER NOT NULL) STRICT;CREATE TABLE IF NOT EXISTS events (id TEXT, order_id TEXT, type TEXT, amount INTEGER, at INTEGER, UNIQUE (order_id, type, amount, at)) STRICT;`);
	}
	place(orderId: string, totalCents: number): void {
		this.#db.prepare("INSERT INTO orders (id, total_cents) VALUES (?, ?)").run(orderId, totalCents);
	}
	receive(e: PaymentEvent): void {
		this.#db.prepare("INSERT OR IGNORE INTO events VALUES (?, ?, ?, ?, ?)").run(e.id, e.orderId, e.type, e.amountCents, e.createdAt);
	}
	page(orderId: string): OrderPage | undefined {
		const order = this.#db.prepare("SELECT total_cents FROM orders WHERE id = ?").get(orderId);
		if (order === undefined) return undefined;
		const rows = this.#db.prepare("SELECT type, sum(amount) AS cents FROM events WHERE order_id = ? GROUP BY type").all(orderId);
		const sums = new Map(rows.map((r) => [String(r.type), Number(r.cents)]));
		const status = (["refunded", "paid", "failed"] as const).find((s) => sums.has(s)) ?? "open";
		return { orderId, totalCents: Number(order.total_cents), status, refundedCents: sums.get("refunded") ?? 0 };
	}
}
