// Wrong: the first renewal is kept for ever, so the second login that runs out gets the old token again
// Caught by: a login that runs out later in the day is renewed too
/** Sends a request to the practice's server. A request can be sent once: its body is used up then. */
export type Send = (request: Request) => Promise<Response>;

export class PracticeClient {
	readonly #send: Send;
	readonly #renew: () => Promise<string>;
	#token: string;
	#renewal: Promise<string> | undefined;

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
		const res = await this.#sendWith(request, this.#token);
		if (res.status !== 401) return res;
		this.#renewal ??= this.#renew().catch((err: unknown) => {
			this.#renewal = undefined;
			throw err;
		});
		this.#token = await this.#renewal;
		return this.#sendWith(request, this.#token);
	}
	#sendWith(request: Request, token: string): Promise<Response> {
		const copy = request.clone();
		copy.headers.set("authorization", `Bearer ${token}`);
		return this.#send(copy);
	}
}
