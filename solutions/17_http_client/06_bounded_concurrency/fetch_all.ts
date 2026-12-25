// Promise.all over 5,000 URLs opens 5,000 requests at once. The other side
// rate-limits you, your process runs out of sockets, or both. Run a fixed
// number at a time instead, and start the next request when one finishes:
//
//	// limit 3: 1, 2 and 3 start; 2 finishes, 4 starts; 1 finishes, 5 starts
//
// It is the pool from 13_async_control/03, on purpose: here you write it again for
// real requests, which can also answer with an error status. Try it without looking.
//
// Results still go back in input order, whatever order the requests finish
// in. fetchAll takes fetch as a parameter, so a test can hold each request
// open and count how many run at once.
//
// Done when: `fetchAll` never has more than `limit` requests open, returns
// the bodies in input order, rejects when a response is not OK, and refuses a
// limit below 1 with a RangeError.
export type Fetch = (url: string) => Promise<Response>;

export async function fetchAll(urls: readonly string[], limit: number, fetchFn: Fetch = fetch): Promise<string[]> {
	if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`limit must be a whole number of 1 or more, got ${limit}`);
	const results: string[] = new Array(urls.length);
	let next = 0;
	const worker = async (): Promise<void> => {
		while (next < urls.length) {
			const i = next++;
			const res = await fetchFn(urls[i]!);
			if (!res.ok) throw new Error(`GET ${urls[i]}: ${res.status}`);
			results[i] = await res.text();
		}
	};
	await Promise.all(Array.from({ length: Math.min(limit, urls.length) }, worker));
	return results;
}
