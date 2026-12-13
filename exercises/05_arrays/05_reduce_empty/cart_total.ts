// I AM NOT DONE

// reduce without an initial value uses the first element as the start, and
// throws a TypeError on an empty array. Always pass the initial value; it
// also fixes the result's type:
//
//	const total = items.reduce((sum, item) => sum + item.cents, 0);
//
// For a plain sum or a lookup, a for...of loop is often clearer than reduce.
//
// TODO:
//  1. Give reduce a start value so an empty cart totals 0.
export function totalCents(items: readonly { cents: number }[]): number {
	return items.map((i) => i.cents).reduce((sum, cents) => sum + cents);
}
