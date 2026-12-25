// Wrong: an entry that is no object is left out, and an order is missing without a word
// Caught by: an answer that is not as promised is an error that names the field
export interface Order {
	id: number;
	/** The name of the buyer. */
	buyer: string;
	totalCents: number;
	placedAt: Date;
}

export interface Options {
	/** The first day, such as "2026-11-28". */
	since: string;
	signal?: AbortSignal;
}

interface Page {
	items: Order[];
	next: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readOrder(raw: unknown): Order {
	if (!isRecord(raw)) throw new Error("orders: an entry of items is no object");
	const { id, buyer, total_cents, placed_at } = raw;
	if (typeof id !== "number") throw new Error("orders: id is no number");
	if (!isRecord(buyer) || typeof buyer.name !== "string") throw new Error(`order ${id}: buyer has no name`);
	if (!Number.isInteger(total_cents)) throw new Error(`order ${id}: total_cents is no whole number`);
	const placedAt = new Date(typeof placed_at === "string" ? placed_at : Number.NaN);
	if (Number.isNaN(placedAt.getTime())) throw new Error(`order ${id}: placed_at is no time`);
	return { id, buyer: buyer.name, totalCents: Number(total_cents), placedAt };
}

function readPage(raw: unknown): Page {
	if (!isRecord(raw)) throw new Error("orders: the answer is no object");
	const { items, next_cursor: next } = raw;
	if (!Array.isArray(items)) throw new Error("orders: items is no list");
	// A missing cursor is not the last page. If the field is renamed one day, we want to hear of it.
	if (typeof next !== "string" && next !== null) throw new Error("orders: next_cursor is neither text nor null");
	return { items: items.filter(isRecord).map(readOrder), next };
}

export async function* orders(base: string, { since, signal }: Options): AsyncGenerator<Order, void, undefined> {
	const url = new URL("/orders", base);
	url.searchParams.set("since", since);
	const used = new Set<string>();
	while (true) {
		const res = await fetch(url, { signal: signal ?? null });
		if (!res.ok) {
			await res.body?.cancel();
			throw new Error(`GET /orders: ${res.status}`);
		}
		const { items, next } = readPage(await res.json());
		for (const order of items) {
			yield order;
			// Printing a label takes time, and the signal can abort while the loop works on this order.
			signal?.throwIfAborted();
		}
		if (next === null) return;
		if (used.has(next)) throw new Error(`GET /orders: the cursor ${next} came for the second time`);
		used.add(next);
		url.searchParams.set("cursor", next);
	}
}
