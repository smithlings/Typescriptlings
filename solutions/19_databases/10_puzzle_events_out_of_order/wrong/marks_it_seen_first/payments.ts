// Wrong: when the second write fails, the event counts as seen and is never applied
// Caught by: an event whose writing breaks off is right after it comes again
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

const RANKS = ["open", "failed", "paid", "refunded"] as const;

export class Payments {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(`
			CREATE TABLE IF NOT EXISTS orders (
				id TEXT PRIMARY KEY,
				total_cents INTEGER,
				rank INTEGER NOT NULL DEFAULT 0,
				refunded_cents INTEGER NOT NULL DEFAULT 0
			) STRICT;
			CREATE TABLE IF NOT EXISTS seen (id TEXT PRIMARY KEY) STRICT
		`);
	}

	/** The shop saves a new order. */
	place(orderId: string, totalCents: number): void {
		this.#db
			.prepare("INSERT INTO orders (id, total_cents) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET total_cents = excluded.total_cents")
			.run(orderId, totalCents);
	}

	receive(event: PaymentEvent): void {
		const { changes } = this.#db.prepare("INSERT INTO seen (id) VALUES (?) ON CONFLICT (id) DO NOTHING").run(event.id);
		if (changes === 0) return;
		this.#apply(event);
	}

	page(orderId: string): OrderPage | undefined {
		const row = this.#db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
		if (row === undefined || row.total_cents === null) return undefined;
		return {
			orderId,
			totalCents: Number(row.total_cents),
			status: RANKS[Number(row.rank)] ?? "open",
			refundedCents: Number(row.refunded_cents),
		};
	}

	#apply(event: PaymentEvent): void {
		const refund = event.type === "refunded" ? event.amountCents : 0;
		this.#db
			.prepare(`INSERT INTO orders (id, rank, refunded_cents) VALUES (?, ?, ?)
				ON CONFLICT (id) DO UPDATE SET rank = max(rank, excluded.rank), refunded_cents = refunded_cents + excluded.refunded_cents`)
			.run(event.orderId, RANKS.indexOf(event.type), refund);
	}
}
