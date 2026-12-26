// Wrong: leaves dates and lists alone, and the next kind of field will need its own exception
// Caught by: the types stay simple, and nothing silences the compiler
import type { Line, Order } from "./order.ts";

/** Everything optional, except inside dates and lists. */
export type DeepPartial<T> = T extends Date | readonly unknown[] ? T : { [Key in keyof T]?: DeepPartial<T[Key]> };

export function aLine({ sku = "BOX-1", pieces = 1 }: DeepPartial<Line> = {}): Line {
	return { sku, pieces };
}

export function anOrder({ id = "O-1", at = new Date("2026-03-02T09:00:00Z"), lines = [aLine()] }: DeepPartial<Order> = {}): Order {
	return { id, at, lines };
}
