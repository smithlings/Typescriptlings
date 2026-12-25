// Wrong: takes the upper of the two middle samples
// Caught by: an even number of samples has the lower of the two middle ones as its median
/** The 50th percentile (median) of request latencies in milliseconds. */
export function p50(latenciesMs: readonly number[]): number | undefined {
	const sorted = latenciesMs.toSorted((a, b) => a - b);
	return sorted[Math.floor(sorted.length / 2)];
}
