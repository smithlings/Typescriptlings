// Wrong: returns the body of a 500 as if it were a page
// Caught by: a response that is not OK rejects instead of being returned as a page
export type Fetch = (url: string) => Promise<Response>;

export async function fetchAll(urls: readonly string[], limit: number, fetchFn: Fetch = fetch): Promise<string[]> {
	if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`limit must be a whole number of 1 or more, got ${limit}`);
	const results: string[] = new Array(urls.length);
	let next = 0;
	const worker = async (): Promise<void> => {
		while (next < urls.length) {
			const i = next++;
			const res = await fetchFn(urls[i]!);
			results[i] = await res.text();
		}
	};
	await Promise.all(Array.from({ length: Math.min(limit, urls.length) }, worker));
	return results;
}
