// I AM NOT DONE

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

export class Payments {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(`
			CREATE TABLE IF NOT EXISTS orders (
				id TEXT PRIMARY KEY,
				total_cents INTEGER NOT NULL,
				status TEXT NOT NULL DEFAULT 'open',
				refunded_cents INTEGER NOT NULL DEFAULT 0
			) STRICT
		`);
	}

	/** The shop saves a new order. */
	place(orderId: string, totalCents: number): void {
		this.#db.prepare("INSERT INTO orders (id, total_cents) VALUES (?, ?)").run(orderId, totalCents);
	}

	receive(event: PaymentEvent): void {
		const refund = event.type === "refunded" ? event.amountCents : 0;
		this.#db
			.prepare("UPDATE orders SET status = ?, refunded_cents = refunded_cents + ? WHERE id = ?")
			.run(event.type, refund, event.orderId);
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
}
