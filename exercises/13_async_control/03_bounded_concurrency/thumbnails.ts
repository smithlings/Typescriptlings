// I AM NOT DONE

// Mapping a list to one promise per item starts every item at once. For ten
// items that is fine. For ten thousand it opens ten thousand sockets or file
// handles, hits rate limits, and runs out of memory.
//
//	const pages = await Promise.all(urls.map((url) => fetch(url, { signal })));
//
// p-limit on npm caps how many run at a time. The code that does it is short.
//
// Done when: `mapLimit` never has more than limit calls of work running at
// once, starts the next as soon as one finishes, returns the results in input
// order, and rejects a limit below 1 with a RangeError.
export async function mapLimit<T, R>(items: readonly T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
	if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`limit must be a whole number of 1 or more, got ${limit}`);
	return Promise.all(items.map(work));
}
