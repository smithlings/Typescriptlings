// Wrong: the provider gives up on an event that is refused again and again, and the page never hears of it
// Caught by: an event that comes before its order is not lost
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

/** Which event decides the status. The order of arrival plays no part in it. */
const STRONGEST_FIRST = ["refunded", "paid", "failed"] as const;

export class Payments {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(`
			CREATE TABLE IF NOT EXISTS orders (
				id TEXT PRIMARY KEY,
				total_cents INTEGER NOT NULL
			) STRICT;
			-- What we were told, as it was told. No foreign key: an event may come before its order.
			CREATE TABLE IF NOT EXISTS payment_events (
				id TEXT PRIMARY KEY,
				order_id TEXT NOT NULL,
				type TEXT NOT NULL,
				amount_cents INTEGER NOT NULL
			) STRICT;
			CREATE INDEX IF NOT EXISTS payment_events_by_order ON payment_events (order_id)
		`);
	}

	/** The shop saves a new order. */
	place(orderId: string, totalCents: number): void {
		this.#db.prepare("INSERT INTO orders (id, total_cents) VALUES (?, ?)").run(orderId, totalCents);
	}

	receive(event: PaymentEvent): void {
		if (this.#db.prepare("SELECT 1 FROM orders WHERE id = ?").get(event.orderId) === undefined) {
			throw new Error(`no order ${event.orderId}`);
		}
		// One statement, so it happens completely or not at all.
		this.#db
			.prepare("INSERT INTO payment_events (id, order_id, type, amount_cents) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO NOTHING")
			.run(event.id, event.orderId, event.type, event.amountCents);
	}

	page(orderId: string): OrderPage | undefined {
		const order = this.#db.prepare("SELECT total_cents FROM orders WHERE id = ?").get(orderId);
		if (order === undefined) return undefined;
		const events = this.#db.prepare("SELECT type, amount_cents FROM payment_events WHERE order_id = ?").all(orderId);
		const refunds = events.filter((event) => event.type === "refunded");
		return {
			orderId,
			totalCents: Number(order.total_cents),
			status: STRONGEST_FIRST.find((type) => events.some((event) => event.type === type)) ?? "open",
			refundedCents: refunds.reduce((sum, event) => sum + Number(event.amount_cents), 0),
		};
	}
}
