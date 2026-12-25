// Wrong: runs fixed batches, so one slow request holds up the next ones
// Caught by: the next request starts as soon as one finishes, even while another is slow
export type Fetch = (url: string) => Promise<Response>;

export async function fetchAll(urls: readonly string[], limit: number, fetchFn: Fetch = fetch): Promise<string[]> {
	if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`limit must be a whole number of 1 or more, got ${limit}`);
	const results: string[] = [];
	const get = async (url: string): Promise<string> => {
		const res = await fetchFn(url);
		if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
		return res.text();
	};
	for (let i = 0; i < urls.length; i += limit) {
		results.push(...(await Promise.all(urls.slice(i, i + limit).map(get))));
	}
	return results;
}
