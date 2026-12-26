// Split ids into batches for a bulk API that takes at most `size` per call,
// with the ids sorted numerically first so batches are stable between runs.
//
//	batches(["10", "9", "2"], 2) // [["2", "9"], ["10"]]
//
// TODO:
//  1. Sort by numeric value, not by text (02).
//  2. Leave the caller's array in its order (03).
//  3. Keep refusing a size below 1.
//
// Done when: `batches` splits numerically sorted ids into batches of at most
// size, leaves the caller's ids alone, and throws a RangeError for a size
// below 1.
export function batches(ids: readonly string[], size: number): string[][] {
	if (!Number.isInteger(size) || size < 1) throw new RangeError(`batch size must be a whole number of 1 or more, got ${size}`);
	const sorted = ids.toSorted((a, b) => Number(a) - Number(b));
	const out: string[][] = [];
	for (let i = 0; i < sorted.length; i += size) {
		out.push(sorted.slice(i, i + size));
	}
	return out;
}
