// Wrong: runs fixed batches, so one slow item leaves the other slots idle
// Caught by: the next call starts as soon as one finishes, even while another is slow
export async function mapLimit<T, R>(items: readonly T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
	if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`limit must be a whole number of 1 or more, got ${limit}`);
	const results: R[] = [];
	for (let i = 0; i < items.length; i += limit) {
		results.push(...(await Promise.all(items.slice(i, i + limit).map(work))));
	}
	return results;
}
