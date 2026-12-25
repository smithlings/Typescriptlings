// I AM NOT DONE

// The end-of-run summary of a test reporter lists the slowest tests, so
// someone notices when a test that used to take 5 ms starts taking 900. It
// finds the duration of the n-th slowest test and keeps every test at least
// that slow, slowest first. Tests are listed in the order they ran. An idea
// from an earlier chapter is wrong in this code.
//
// Done when: `slowest` returns the names of the n slowest `TestResult`s,
// slowest first, for any durations, and every test when there are n or
// fewer.
export interface TestResult {
	name: string;
	durationMs: number;
}

export function slowest(results: readonly TestResult[], n: number): string[] {
	const durations = results
		.map((r) => r.durationMs)
		.toSorted()
		.toReversed();
	const cutoff = durations[n - 1] ?? 0;
	return results
		.filter((r) => r.durationMs >= cutoff)
		.toSorted((a, b) => b.durationMs - a.durationMs)
		.map((r) => r.name);
}
