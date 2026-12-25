// Wrong: no listener and no leak, and an open call ignores that the display was switched off
// Caught by: switching the display off stops the open calls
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
		this.#open.add(call);
		try {
			const reply = await this.#send(`${this.#baseUrl}${path}`, { signal: call.signal });
			if (!reply.ok) throw new Error(`GET ${path} failed with status ${reply.status}`);
			return await reply.json();
		} finally {
			this.#open.delete(call);
		}
	}

	/** Stops every call that is still open. */
	close(): void {
		for (const call of this.#open) call.abort(new Error("the client was closed"));
	}
}
