// I AM NOT DONE

// A request with no deadline can hang for minutes. Every outbound call needs
// one, and the caller often has its own reason to give up too: the user
// navigated away, or the incoming request that started this one was closed.
//
// Take the caller's AbortSignal, make one for the timeout, and combine them
// with AbortSignal.any. The request stops at whichever fires first:
//
//	const signal = AbortSignal.any([callerSignal, AbortSignal.timeout(ms)]);
//	await fetch(url, { signal });
//
// An aborted fetch rejects with a DOMException named "AbortError" (or
// "TimeoutError" for AbortSignal.timeout).
//
// TODO:
//  1. Combine the caller's signal with the timeout, so either one stops the
//     request.
export interface RequestOptions {
	/** Stops the request when the caller gives up. */
	signal: AbortSignal;
	/** Milliseconds before the request is abandoned. */
	timeoutMs: number;
}

export async function getText(url: string, { signal, timeoutMs }: RequestOptions): Promise<string> {
	void signal;
	const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
	if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
	return res.text();
}
