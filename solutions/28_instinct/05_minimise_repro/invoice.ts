// buildInvoices crashes on last night's orders. In a file this size,
// reading for the cause is slow. Shrink the file instead: delete one
// function, branch, field or step at a time and rerun. If the crash
// survives, the cut was safe. If it vanishes, undo: that code is part of
// the cause. What is left is a reproduction you can read at a glance and
// paste into a bug report. Do not fix the crash, and keep the export.
//
// Done when: invoice.ts holds 20 lines of code or fewer (comments and blank
// lines do not count), and `buildInvoices` still throws the same TypeError
// on the orders in the test.
export interface Order {
	lines: { sku: string }[];
}

const CATALOG = new Map([["mug", { cents: 1200 }]]);
const BUNDLES: Record<string, string[]> = { "gift-set": ["mug", "gift-wrap"] };

export function buildInvoices(orders: Order[]): number[] {
	return orders.map((order) =>
		order.lines
			.flatMap((line) => BUNDLES[line.sku] ?? [line.sku])
			.map((sku) => CATALOG.get(sku) as { cents: number })
			.reduce((sum, product) => sum + product.cents, 0),
	);
}
