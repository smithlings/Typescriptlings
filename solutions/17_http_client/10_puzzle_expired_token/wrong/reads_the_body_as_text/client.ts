// Wrong: the body is read as text, and a picture is not text
// Caught by: headers and bytes arrive as they were
/** Sends a request to the practice's server. A request can be sent once: its body is used up then. */
export type Send = (request: Request) => Promise<Response>;

export class PracticeClient {
	readonly #send: Send;
	readonly #renew: () => Promise<string>;
	#token: string;
	#renewal: Promise<void> | undefined;

	constructor(send: Send, renew: () => Promise<string>, token: string) {
		this.#send = send;
		this.#renew = renew;
		this.#token = token;
	}

	/** The user typed the password again. */
	signIn(token: string): void {
		this.#token = token;
	}

	async fetch(request: Request): Promise<Response> {
		const used = this.#token;
		const res = await this.#sendWith(request, used);
		if (res.status !== 401) return res;
		if (this.#token === used) {
			this.#renewal ??= this.#renew()
				.then((token) => { this.#token = token; })
				.finally(() => { this.#renewal = undefined; });
			await this.#renewal;
		}
		return this.#sendWith(request, this.#token);
	}
	async #sendWith(request: Request, token: string): Promise<Response> {
		const text = request.method === "GET" ? undefined : await request.clone().text();
		return this.#send(new Request(request.url, { method: request.method, headers: { ...Object.fromEntries(request.headers), authorization: `Bearer ${token}` }, ...(text === undefined ? {} : { body: text }) }));
	}
}
