// Sound: the listener ends with a signal of its own, so the function that was added needs no name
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
	close(): void {
		for (const call of this.#open) call.abort(new Error("the client was closed"));
	}
	async get(path: string, signal?: AbortSignal): Promise<unknown> {
		signal?.throwIfAborted();
		const call = new AbortController();
		const over = new AbortController();
		signal?.addEventListener("abort", () => call.abort(signal.reason), { signal: over.signal });
		this.#open.add(call);
		try {
			const reply = await this.#send(`${this.#baseUrl}${path}`, { signal: call.signal });
			if (!reply.ok) throw new Error(`GET ${path} failed with status ${reply.status}`);
			return await reply.json();
		} finally {
			this.#open.delete(call);
			over.abort();
		}
	}
}
