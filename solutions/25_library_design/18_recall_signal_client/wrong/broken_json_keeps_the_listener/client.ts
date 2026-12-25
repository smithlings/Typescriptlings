// Wrong: tidies up on each way out that somebody thought of, and a body that is no JSON is not one of them
// Caught by: a day of calls leaves the caller's signal as it was
export interface Reply { ok: boolean; status: number; json(): Promise<unknown> }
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
	/** Cleans up on each way out that somebody thought of. json() that rejects was not one of them. */
	async get(path: string, signal?: AbortSignal): Promise<unknown> {
		signal?.throwIfAborted();
		const call = new AbortController();
		const stop = (): void => call.abort(signal?.reason);
		signal?.addEventListener("abort", stop, { once: true });
		this.#open.add(call);
		const over = (): void => {
			this.#open.delete(call);
			signal?.removeEventListener("abort", stop);
		};
		const reply = await this.#send(`${this.#baseUrl}${path}`, { signal: call.signal }).catch((err: unknown) => {
			over();
			throw err;
		});
		if (!reply.ok) {
			over();
			throw new Error(`GET ${path} failed with status ${reply.status}`);
		}
		const body = await reply.json();
		over();
		return body;
	}
}
