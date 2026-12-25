// Sound: `Pick` keeps the fields required, so a test cannot pass undefined by mistake
import type { Line, Order } from "./order.ts";
/** Pick keeps the fields required, so a field that is passed in cannot be undefined. */
export function aLine<Name extends keyof Line = never>(fields?: Pick<Line, Name>): Line {
	return { sku: "BOX-1", pieces: 1, ...fields };
}
export function anOrder<Name extends keyof Order = never>(fields?: Pick<Order, Name>): Order {
	return { id: "O-1", at: new Date("2026-03-02T09:00:00Z"), lines: [aLine()], ...fields };
}
