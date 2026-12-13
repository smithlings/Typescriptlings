// I AM NOT DONE

// Promise.all over 5,000 URLs opens 5,000 requests at once. The other side
// rate-limits you, your process runs out of sockets, or both. Run a fixed
// number at a time instead: a few workers, each taking the next URL until
// none are left.
//
//	const worker = async () => { while (next < urls.length) { const i = next++; ... } };
//	await Promise.all(Array.from({ length: limit }, worker));
//
// Results go back by index, so their order matches the input whatever order
// the requests finish in. fetchAll takes fetch as a parameter, so a test can
// hold each request open and count how many run at once.
//
// TODO:
//  1. Replace the unbounded Promise.all with `limit` workers.
export type Fetch = (url: string) => Promise<Response>;

export async function fetchAll(urls: readonly string[], limit: number, fetchFn: Fetch = fetch): Promise<string[]> {
	if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`limit must be a whole number of 1 or more, got ${limit}`);
	return Promise.all(
		urls.map(async (url) => {
			const res = await fetchFn(url);
			if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
			return res.text();
		}),
	);
}
