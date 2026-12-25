// Wrong: a spread copies undefined as well, and it wins over the example value
// Caught by: a field that is passed in as undefined breaks nothing
import type { Line, Order } from "./order.ts";
export const aLine = (fields: Partial<Line> = {}): Line => ({ sku: "BOX-1", pieces: 1, ...fields });
export const anOrder = (fields: Partial<Order> = {}): Order => ({ id: "O-1", at: new Date("2026-03-02T09:00:00Z"), lines: [aLine()], ...fields });
