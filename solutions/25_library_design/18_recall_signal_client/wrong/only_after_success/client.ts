// Wrong: takes the listener off when the answer is there, and failed calls leave theirs
// Caught by: a day of calls leaves the caller's signal as it was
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
			const answer = await reply.json();
			signal?.removeEventListener("abort", stop);
			return answer;
		} finally {
			this.#open.delete(call);
		}
	}

	/** Stops every call that is still open. */
	close(): void {
		for (const call of this.#open) call.abort(new Error("the client was closed"));
	}
}
