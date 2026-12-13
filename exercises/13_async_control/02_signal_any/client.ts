// I AM NOT DONE

// A request often has two reasons to stop: the caller gave up (their own
// signal), or it took too long (your timeout). AbortSignal.any combines
// signals into one that aborts when any of them does:
//
//	const signal = AbortSignal.any([callerSignal, AbortSignal.timeout(5_000)]);
//	await fetch(url, { signal });
//
// Passing only the timeout drops the caller's cancel on the floor; passing
// only the caller's signal lets a hung server hold the request forever. The
// timeout is a signal the caller may replace, so a test can fire it without
// waiting five seconds.
//
// TODO:
//  1. Pass fetch a signal that aborts on the caller's signal or the timeout.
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
