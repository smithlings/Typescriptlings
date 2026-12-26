// "The payment provider sends 'refunded' before 'paid', and 'paid' twice. The
// order page must be right at every moment."
//
// A shop for sheet music hears about its payments from a provider, one event at
// a time, through `receive`. The provider promises that each event arrives, and
// nothing about when: events overtake each other, some come twice, and a fast one
// comes before the shop has saved the order. When `receive` throws, the same
// event is sent again later. After ten failures the provider gives up on it. The
// shop's server restarts with every new version, and a new `Payments` then opens
// the same database.
//
// Done when: `Payments` shows the right page after each `PaymentEvent`. These are
// three orders, and what their pages have to say, with the sum of the money that
// went back in cents. The rule behind them is for you to find.
//
//   what arrived                             the page after each event
//   paid, failed                             paid, paid
//   refunded, paid, the same refunded        refunded 1000, 1000, 1000
//   failed, paid, refunded, a new refunded   failed, paid, refunded 1000, 2000
//
// An order without events is "open", and `page` is undefined until `place` has
// saved the order. An event whose writing breaks off halfway does no harm when it
// comes again.
import type { DatabaseSync } from "node:sqlite";

export interface PaymentEvent {
	/** The same when the provider sends the event again. */
	id: string;
	orderId: string;
	type: "failed" | "paid" | "refunded";
	amountCents: number;
	/** When it happened, in whole seconds, by the clock of the machine that noticed. These clocks differ a little. */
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
