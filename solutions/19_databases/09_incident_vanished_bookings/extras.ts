import type { DatabaseSync } from "node:sqlite";

export interface ExtraOrder {
	extra: string;
	quantity: number;
}

/** The extras of a request; a guest who wants none may leave them out. */
export function parseExtras(value: unknown): ExtraOrder[] | undefined {
	if (value === undefined) return [];
	if (!Array.isArray(value)) return undefined;
	const orders: ExtraOrder[] = [];
	for (const item of value as unknown[]) {
		if (typeof item !== "object" || item === null) return undefined;
		const { extra, quantity } = item as Record<string, unknown>;
		if (typeof extra !== "string" || typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) return undefined;
		orders.push({ extra, quantity });
	}
	return orders;
}

export function addExtra(db: DatabaseSync, reference: string, { extra, quantity }: ExtraOrder): void {
	db.prepare("INSERT INTO booking_extras (reference, extra, quantity) VALUES (?, ?, ?)").run(reference, extra, quantity);
}

/** What was ordered with a booking, such as "2 x firewood". */
export function extrasOf(db: DatabaseSync, reference: string): string[] {
	const rows = db.prepare("SELECT extra, quantity FROM booking_extras WHERE reference = ? ORDER BY extra").all(reference);
	return rows.map((row) => `${row.quantity} x ${row.extra}`);
}
