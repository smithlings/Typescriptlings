// I AM NOT DONE

// reduce folds an array into one value. Without a start value it uses the
// first element as the start, and on an empty array it throws a TypeError.
// An empty cart, an empty page of results: empty arrays are normal input.
//
//	const longest = words.reduce((a, w) => (w.length > a.length ? w : a));
//
// For a plain sum, a for...of loop is often clearer than reduce.
//
// TODO:
//  1. Make the sum work when there are no items.
//
// Done when: `totalCents` adds item prices, and an empty cart totals 0.
export function totalCents(items: readonly { cents: number }[]): number {
	return items.map((i) => i.cents).reduce((sum, cents) => sum + cents);
}
