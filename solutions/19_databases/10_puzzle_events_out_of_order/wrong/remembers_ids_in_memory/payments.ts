// Wrong: the sums are in the database, the ids that were seen are gone after a restart
// Caught by: a restart of the server forgets nothing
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
	readonly #seen = new Set<string>();

	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, total INTEGER, rank INTEGER NOT NULL DEFAULT 0, refunded INTEGER NOT NULL DEFAULT 0) STRICT; CREATE TABLE IF NOT EXISTS seen (id TEXT PRIMARY KEY) STRICT;`);
	}
	place(orderId: string, totalCents: number): void {
		this.#db.prepare("INSERT INTO orders (id, total) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET total = excluded.total").run(orderId, totalCents);
	}
	receive(e: PaymentEvent): void {
		this.#db.exec("BEGIN IMMEDIATE");
		try {
			if (!this.#seen.has(e.id)) {
				const rank = { failed: 1, paid: 2, refunded: 3 }[e.type];
				const cents = e.type === "refunded" ? e.amountCents : 0;
				this.#db.prepare("INSERT OR IGNORE INTO orders (id) VALUES (?)").run(e.orderId);
				this.#db.prepare("UPDATE orders SET rank = max(rank, ?), refunded = refunded + ? WHERE id = ?").run(rank, cents, e.orderId);
			}
			this.#db.exec("COMMIT");
			this.#seen.add(e.id);
		} catch (err) {
			if (this.#db.isTransaction) this.#db.exec("ROLLBACK");
			throw err;
		}
	}
	page(orderId: string): OrderPage | undefined {
		const row = this.#db.prepare("SELECT * FROM orders WHERE id = ? AND total IS NOT NULL").get(orderId);
		if (row === undefined) return undefined;
		const status = (["open", "failed", "paid", "refunded"] as const)[Number(row.rank)] ?? "open";
		return { orderId, totalCents: Number(row.total), status, refundedCents: Number(row.refunded) };
	}
}
