// Wrong: every test gets the same list and the same date
// Caught by: two orders share no data
import type { Line, Order } from "./order.ts";

const line: Line = { sku: "BOX-1", pieces: 1 };
const order: Order = { id: "O-1", at: new Date("2026-03-02T09:00:00Z"), lines: [line] };

export function anOrder(fields: Partial<Order> = {}): Order {
	return { ...order, ...fields };
}

export function aLine(fields: Partial<Line> = {}): Line {
	return { ...line, ...fields };
}
