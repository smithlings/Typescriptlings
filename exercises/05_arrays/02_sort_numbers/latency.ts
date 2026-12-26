// I AM NOT DONE

// Sorting numbers is one of the first things people do with an array, and one
// of the first places JavaScript surprises them. Know what sort and toSorted
// do when called with no arguments before trusting them with numbers.
//
//	["pear", "apple", "fig"].toSorted(); // ["apple", "fig", "pear"]
//
// For strings people read, use localeCompare or Intl.Collator, so accented
// letters sort next to plain ones.
//
// TODO:
//  1. Sort the latencies by their value.
//
// Done when: `p50` returns the median latency, or undefined for no samples.
// With an even number of samples that is the lower of the two in the middle.
/** The 50th percentile (median) of request latencies in milliseconds. */
export function p50(latenciesMs: readonly number[]): number | undefined {
	const sorted = latenciesMs.toSorted();
	return sorted[Math.floor((sorted.length - 1) / 2)];
}
