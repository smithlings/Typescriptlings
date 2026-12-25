// Wrong: a 401 that arrives after the renewal starts a second one, although a new token is there
// Caught by: a refusal that arrives late does not renew again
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
		const res = await this.#sendWith(this.#token, request);
		if (res.status !== 401) return res;
		this.#renewal ??= this.#renew()
			.then((token) => {
				this.#token = token;
			})
			.finally(() => {
				this.#renewal = undefined;
			});
		await this.#renewal;
		return this.#sendWith(this.#token, request);
	}

	/** Sends a copy, so that the request itself can be sent again. */
	#sendWith(token: string, request: Request): Promise<Response> {
		const copy = request.clone();
		copy.headers.set("authorization", `Bearer ${token}`);
		return this.#send(copy);
	}
}
