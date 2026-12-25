// Wrong: the listener goes when the headers are there, and a slow body can no longer be stopped
// Caught by: a call whose body is still on its way can be stopped as well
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
	/** The listener goes when the headers are there. A slow body can no longer be stopped. */
	async get(path: string, signal?: AbortSignal): Promise<unknown> {
		signal?.throwIfAborted();
		const call = new AbortController();
		const stop = (): void => call.abort(signal?.reason);
		signal?.addEventListener("abort", stop, { once: true });
		this.#open.add(call);
		const reply = await this.#send(`${this.#baseUrl}${path}`, { signal: call.signal }).finally(() => {
			this.#open.delete(call);
			signal?.removeEventListener("abort", stop);
		});
		if (!reply.ok) throw new Error(`GET ${path} failed with status ${reply.status}`);
		return reply.json();
	}
}
