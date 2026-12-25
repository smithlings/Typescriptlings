// This client belongs to a library for tide tables. A harbour uses it for the display at the
// pier. The display makes one client and one `AbortSignal` when it starts, passes
// the signal to every call, and aborts it when it is switched off.
//
// Reported by the harbour: "After some hours Node prints
// MaxListenersExceededWarning: Possible EventTarget memory leak detected. The memory
// grows until the display restarts at night."
//
// Done when:
//  - `TideClient` calls `Send` and gives back the answer, and a failed call still rejects.
//  - when the caller's signal aborts, an open call stops, also while `json()` is still
//    reading. `Send` obeys the signal that it gets, as `fetch` does, so the call rejects
//    with the reason. If the signal had aborted before the call, nothing is sent.
//  - `close` stops all open calls in the same way.
//  - the caller's signal is as it was once a call is over, however it ended.
export interface Reply {
	ok: boolean;
	status: number;
	json(): Promise<unknown>;
}

export type Send = (url: string, options: { signal: AbortSignal }) => Promise<Reply>;

export class TideClient {
	readonly #baseUrl: string;
	readonly #send: Send;
	readonly #open = new Set<AbortController>();

	constructor(baseUrl: string, send: Send) {
		this.#baseUrl = baseUrl;
		this.#send = send;
	}

	async get(path: string, signal?: AbortSignal): Promise<unknown> {
		signal?.throwIfAborted();
		const call = new AbortController();
		const stop = (): void => call.abort(signal?.reason);
		signal?.addEventListener("abort", stop, { once: true });
		this.#open.add(call);
		try {
			const reply = await this.#send(`${this.#baseUrl}${path}`, { signal: call.signal });
			if (!reply.ok) throw new Error(`GET ${path} failed with status ${reply.status}`);
			return await reply.json();
		} finally {
			this.#open.delete(call);
			signal?.removeEventListener("abort", stop);
		}
	}

	/** Stops every call that is still open. */
	close(): void {
		for (const call of this.#open) call.abort(new Error("the client was closed"));
	}
}
