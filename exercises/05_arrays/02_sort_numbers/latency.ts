// I AM NOT DONE

// sort() with no comparator converts every element to a string and sorts
// the strings, so [10, 9, 100] sorts as [10, 100, 9]. For numbers, pass a
// comparator that returns negative, zero or positive:
//
//	values.toSorted((a, b) => a - b); // ascending
//
// For strings people read, use localeCompare or Intl.Collator, so "é" sorts
// next to "e".
//
// TODO:
//  1. Sort the latencies as numbers.
/** The 50th percentile (median) of request latencies in milliseconds. */
export function p50(latenciesMs: readonly number[]): number | undefined {
	const sorted = latenciesMs.toSorted();
	return sorted[Math.floor((sorted.length - 1) / 2)];
}
