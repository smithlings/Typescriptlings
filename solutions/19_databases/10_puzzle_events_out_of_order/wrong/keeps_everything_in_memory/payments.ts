// Wrong: nothing is in the database, so a restart empties every page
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
	readonly #orders = new Map<string, number>();
	readonly #events = new Map<string, PaymentEvent>();
	constructor(_db: DatabaseSync) {}
	place(orderId: string, totalCents: number): void { this.#orders.set(orderId, totalCents); }
	receive(event: PaymentEvent): void { this.#events.set(event.id, event); }
	page(orderId: string): OrderPage | undefined {
		const totalCents = this.#orders.get(orderId);
		if (totalCents === undefined) return undefined;
		const mine = [...this.#events.values()].filter((e) => e.orderId === orderId);
		const status = (["refunded", "paid", "failed"] as const).find((s) => mine.some((e) => e.type === s)) ?? "open";
		return { orderId, totalCents, status, refundedCents: mine.filter((e) => e.type === "refunded").reduce((n, e) => n + e.amountCents, 0) };
	}
}
