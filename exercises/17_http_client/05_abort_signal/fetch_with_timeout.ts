// I AM NOT DONE

// A request with no deadline can hang for minutes. Every outbound call needs
// one, and the caller often has its own reason to give up too: the user
// navigated away, or the incoming request that started this one was closed.
// A request should stop at whichever comes first. fetch takes one
// AbortSignal:
//
//	await fetch(url, { signal: AbortSignal.timeout(5_000) });
//	controller.abort(); // rejects any fetch given controller.signal
//
// You joined two signals in 13_async_control/02 already, for a fetch of the test. Here
// the real fetch talks to a server that never answers.
//
// An aborted fetch rejects with a DOMException named "AbortError" (or
// "TimeoutError" for AbortSignal.timeout).
//
// Done when: `getText` returns the body of a request that answers in time,
// and rejects with an AbortError as soon as the caller's signal aborts,
// while still giving up after `timeoutMs`.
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
