// Wrong: takes lines with gaps and fills them, so a forgotten sku is a box that nobody ordered
// Caught by: an order that would break later does not compile
import type { Line, Order } from "./order.ts";

export function aLine(fields: Partial<Line> = {}): Line {
	return { sku: "BOX-1", pieces: 1, ...fields };
}

export function anOrder({ lines = [{}], ...fields }: Partial<Omit<Order, "lines">> & { lines?: Partial<Line>[] } = {}): Order {
	return { id: "O-1", at: new Date("2026-03-02T09:00:00Z"), ...fields, lines: lines.map((line) => aLine(line)) };
}
