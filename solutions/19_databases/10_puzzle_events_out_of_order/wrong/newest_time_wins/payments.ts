// Wrong: two events can have the same second, and then the last to arrive wins again
// Caught by: an event that comes late does not turn the page back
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
		db.exec(`
			CREATE TABLE IF NOT EXISTS orders (
				id TEXT PRIMARY KEY,
				total_cents INTEGER NOT NULL,
				status TEXT NOT NULL DEFAULT 'open',
				refunded_cents INTEGER NOT NULL DEFAULT 0,
				changed_at INTEGER NOT NULL DEFAULT 0
			) STRICT;
			CREATE TABLE IF NOT EXISTS seen (id TEXT PRIMARY KEY) STRICT
		`);
	}

	/** The shop saves a new order. */
	place(orderId: string, totalCents: number): void {
		this.#db.prepare("INSERT INTO orders (id, total_cents) VALUES (?, ?)").run(orderId, totalCents);
	}

	receive(event: PaymentEvent): void {
		this.#db.exec("BEGIN IMMEDIATE");
		try {
			const { changes } = this.#db.prepare("INSERT INTO seen (id) VALUES (?) ON CONFLICT (id) DO NOTHING").run(event.id);
			if (changes > 0) this.#apply(event);
			this.#db.exec("COMMIT");
		} catch (err) {
			this.#db.exec("ROLLBACK");
			throw err;
		}
	}

	page(orderId: string): OrderPage | undefined {
		const row = this.#db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
		if (row === undefined) return undefined;
		return {
			orderId,
			totalCents: Number(row.total_cents),
			status: row.status as OrderPage["status"],
			refundedCents: Number(row.refunded_cents),
		};
	}

	#apply(event: PaymentEvent): void {
		const refund = event.type === "refunded" ? event.amountCents : 0;
		this.#db.prepare("UPDATE orders SET refunded_cents = refunded_cents + ? WHERE id = ?").run(refund, event.orderId);
		this.#db
			.prepare("UPDATE orders SET status = ?, changed_at = ? WHERE id = ? AND changed_at <= ?")
			.run(event.type, event.createdAt, event.orderId, event.createdAt);
	}
}
