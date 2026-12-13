// Promise.all(items.map(work)) starts every item at once. For ten items that
// is fine. For ten thousand it opens ten thousand sockets or file handles,
// hits rate limits, and runs out of memory. Cap how many run at a time:
// start `limit` workers that each take the next item until none are left.
//
//	await Promise.all(Array.from({ length: limit }, async () => {
//		while (next < items.length) { const i = next++; results[i] = await work(items[i]); }
//	}));
//
// p-limit on npm does the same; the loop above is short enough to own.
//
// TODO:
//  1. Run at most `limit` calls at once, and keep results in input order.
export async function mapLimit<T, R>(items: readonly T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
	if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`limit must be a whole number of 1 or more, got ${limit}`);
	const results: R[] = new Array(items.length);
	let next = 0;
	const worker = async (): Promise<void> => {
		while (next < items.length) {
			const i = next++;
			results[i] = await work(items[i]!);
		}
	};
	await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
	return results;
}
