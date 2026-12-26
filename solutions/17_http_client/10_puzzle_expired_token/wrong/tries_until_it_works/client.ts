// Wrong: an address that always answers 401 is asked for ever
// Caught by: an address that refuses a fresh login too gives back its 401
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
		const res = await this.#sendWith(used, request);
		if (res.status !== 401) return res;
		// A 401 speaks about the token that was sent. If there is a newer one by now, that is all we need.
		if (used === this.#token) await this.#renewed(used);
		return this.fetch(request);
	}

	/** Everyone who asks while a renewal is under way waits for that one. */
	#renewed(expired: string): Promise<void> {
		this.#renewal ??= this.#renew()
			.then((token) => {
				// Not if somebody signed in while we waited.
				if (this.#token === expired) this.#token = token;
			})
			.finally(() => {
				this.#renewal = undefined;
			});
		return this.#renewal;
	}

	/** Sends a copy, so that the request itself can be sent again. */
	#sendWith(token: string, request: Request): Promise<Response> {
		const copy = request.clone();
		copy.headers.set("authorization", `Bearer ${token}`);
		return this.#send(copy);
	}
}
