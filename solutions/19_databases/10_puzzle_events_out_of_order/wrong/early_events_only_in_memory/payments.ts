// Wrong: an event before its order waits in memory, and a restart loses it
// Caught by: a restart does not lose an event that waits for its order
import type { DatabaseSync } from "node:sqlite";
export interface PaymentEvent { id: string; orderId: string; type: "failed" | "paid" | "refunded"; amountCents: number; createdAt: number }
export interface OrderPage { orderId: string; totalCents: number; status: "open" | "failed" | "paid" | "refunded"; refundedCents: number }
export class Payments {
	readonly #db: DatabaseSync;
	readonly #early = new Map<string, PaymentEvent[]>();
	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, total_cents INTEGER NOT NULL) STRICT;
			CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, order_id TEXT NOT NULL, type TEXT NOT NULL, cents INTEGER NOT NULL, created INTEGER NOT NULL) STRICT`);
	}
	place(orderId: string, totalCents: number): void {
		this.#db.prepare("INSERT INTO orders (id, total_cents) VALUES (?, ?)").run(orderId, totalCents);
		for (const event of this.#early.get(orderId) ?? []) this.receive(event);
	}
	receive(event: PaymentEvent): void {
		if (this.page(event.orderId) === undefined) {
			this.#early.getOrInsertComputed(event.orderId, () => []).push(event);
			return;
		}
		this.#db.prepare("INSERT OR IGNORE INTO events VALUES (?, ?, ?, ?, ?)").run(event.id, event.orderId, event.type, event.amountCents, event.createdAt);
	}
	page(orderId: string): OrderPage | undefined {
		const order = this.#db.prepare("SELECT total_cents FROM orders WHERE id = ?").get(orderId);
		if (order === undefined) return undefined;
		const last = this.#db.prepare("SELECT type FROM events WHERE order_id = ? ORDER BY CASE type WHEN 'refunded' THEN 3 WHEN 'paid' THEN 2 ELSE 1 END DESC LIMIT 1").get(orderId);
		const sum = this.#db.prepare("SELECT coalesce(sum(cents), 0) AS cents FROM events WHERE order_id = ? AND type = 'refunded'").get(orderId);
		return { orderId, totalCents: Number(order.total_cents), status: (last?.type ?? "open") as OrderPage["status"], refundedCents: Number(sum?.cents) };
	}
}
