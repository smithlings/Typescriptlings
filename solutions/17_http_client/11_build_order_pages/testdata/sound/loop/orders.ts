// Sound: checks each order only when the loop reaches it. One bad order does not cost you the good ones before it, but the packing lists of half a page are printed before anybody hears of it
export interface Order {
	id: number;
	buyer: string;
	totalCents: number;
	placedAt: Date;
}
export interface Options {
	since: string;
	signal?: AbortSignal;
}
type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === "object" && v !== null;
function parse(v: unknown): Order {
	if (!isObject(v)) throw new Error("items holds something that is no order");
	if (typeof v.id !== "number") throw new Error("id is no number");
	if (typeof v.total_cents !== "number" || !Number.isInteger(v.total_cents)) throw new Error("total_cents is no whole number");
	if (!isObject(v.buyer) || typeof v.buyer.name !== "string") throw new Error("buyer has no name");
	const buyer = v.buyer.name;
	if (typeof v.placed_at !== "string") throw new Error("placed_at is no text");
	const placedAt = new Date(v.placed_at);
	if (Number.isNaN(placedAt.getTime())) throw new Error("placed_at is no time");
	return { id: v.id, buyer, totalCents: v.total_cents, placedAt };
}
export async function* orders(base: string, { since, signal }: Options): AsyncGenerator<Order, void, undefined> {
	const seen = new Set<string>();
	let cursor: string | null = null;
	do {
		const url = new URL("/orders", base);
		url.searchParams.set("since", since);
		if (cursor !== null) url.searchParams.set("cursor", cursor);
		const res: Response = await fetch(url, { signal: signal ?? null });
		if (!res.ok) throw new Error(`orders: status ${res.status}`);
		const page: unknown = await res.json();
		if (!isObject(page) || !Array.isArray(page.items)) throw new Error("items is no list");
		const next: unknown = page.next_cursor;
		if (next !== null && typeof next !== "string") throw new Error("next_cursor is no text");
		for (const item of page.items) {
			yield parse(item);
			signal?.throwIfAborted();
		}
		if (next !== null) {
			if (seen.has(next)) throw new Error("next_cursor came twice");
			seen.add(next);
		}
		cursor = next;
	} while (cursor !== null);
}
