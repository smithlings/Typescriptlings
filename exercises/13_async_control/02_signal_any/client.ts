// I AM NOT DONE

// A request often has two reasons to stop: the caller gave up (their own
// signal), or it took too long (the timeout). fetch takes one signal.
// Passing only the timeout drops the caller's cancel on the floor; passing
// only the caller's signal lets a hung server hold the request forever.
//
//	const timeout = AbortSignal.timeout(5_000); // aborts itself after 5s
//
// The timeout is a signal the caller may replace, so a test can fire it
// without waiting five seconds.
//
// Done when: the signal `getJson` hands to its `Fetch` aborts when the
// caller's signal aborts and when the timeout fires, with that one's reason.
export type Fetch = (url: string, init: { signal: AbortSignal }) => Promise<Response>;

export interface GetOptions {
	/** The caller's cancel. */
	signal: AbortSignal;
	/** Aborts a request that takes too long. Defaults to five seconds. */
	timeout?: AbortSignal;
}

export async function getJson(fetch: Fetch, url: string, { signal, timeout = AbortSignal.timeout(5_000) }: GetOptions): Promise<unknown> {
	void signal;
	const res = await fetch(url, { signal: timeout });
	return res.json();
}
