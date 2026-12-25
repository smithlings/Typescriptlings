// A transport firm tests its delivery notes. The tests need orders, and most tests care
// about one field only. So somebody wrote a type that makes everything optional, on every
// level, and a function that fills the gaps.
//
// The test for a long list was green for a month. The note in it said
// "3 x undefined". And a test with `at: {}` crashed in a place that had nothing to do
// with it.
//
// Done when:
//  - `anOrder()` returns a complete `Order`, and `aLine()` a complete `Line`. Fields that
//    are passed in win, and two calls share no data.
//  - `anOrder({ at: undefined })` does not compile, or it still gives a complete order.
//  - `anOrder({ at: {} })`, `anOrder({ lines: [undefined] })` and
//    `anOrder({ lines: [{ pieces: 3 }] })` do not compile. With `aLine({ pieces: 3 })` in
//    the list, the last one does.
//  - the message for `{ at: {} }` speaks of a `Date`.
//  - no type in test_data.ts goes through the fields of another one (`in keyof`), and the
//    file has no `any`, no `as` and no `!`.
//  - `note` and order.ts stay as they are.
import type { Line, Order } from "./order.ts";

export function aLine({ sku = "BOX-1", pieces = 1 }: Partial<Line> = {}): Line {
	return { sku, pieces };
}

export function anOrder({ id = "O-1", at = new Date("2026-03-02T09:00:00Z"), lines = [aLine()] }: Partial<Order> = {}): Order {
	return { id, at, lines };
}
