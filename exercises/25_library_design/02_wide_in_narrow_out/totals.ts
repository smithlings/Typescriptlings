// I AM NOT DONE

// Callers hold their data in whatever shape suits them: an array, a readonly
// array from a config, a Set, a generator over database rows. A parameter
// typed as the one shape you happened to use makes every other caller copy
// or cast first. Ask for the least you need: if the function only loops,
// any iterable will do.
//
// Return values go the other way. A precise return type is something the
// caller can use without checks; `Record<string, unknown>` or `any` makes
// every caller narrow or cast, and hides your mistakes from the compiler.
//
//	function countWords(lines: Iterable<string>): number
//
// Done when: `summarize` accepts any collection of `LineItem` the tests
// pass, and its result is a `Totals` that callers read without casts.
export interface LineItem {
	readonly sku: string;
	readonly quantity: number;
	readonly unitCents: number;
}

export interface Totals {
	readonly lines: number;
	readonly cents: number;
	readonly quantityBySku: ReadonlyMap<string, number>;
}

export function summarize(items: LineItem[]): Record<string, unknown> {
	let cents = 0;
	const quantityBySku = new Map<string, number>();
	for (let i = 0; i < items.length; i++) {
		const item = items[i]!;
		cents += item.quantity * item.unitCents;
		quantityBySku.set(item.sku, (quantityBySku.get(item.sku) ?? 0) + item.quantity);
	}
	return { lines: items.length, cents, quantityBySku };
}
