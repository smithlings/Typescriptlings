// Sound: `AbortSignal.any` joins the two signals, so there is no listener that somebody could forget to remove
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
		this.#open.add(call);
		try {
			const both = signal === undefined ? call.signal : AbortSignal.any([signal, call.signal]);
			const reply = await this.#send(`${this.#baseUrl}${path}`, { signal: both });
			if (!reply.ok) throw new Error(`GET ${path} failed with status ${reply.status}`);
			return await reply.json();
		} finally {
			this.#open.delete(call);
		}
	}
}
