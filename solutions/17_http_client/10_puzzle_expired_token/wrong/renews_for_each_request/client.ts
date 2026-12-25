// Wrong: ten requests that met the expired login renew it ten times
// Caught by: ten requests at once need one renewal
/** Sends a request to the practice's server. A request can be sent once: its body is used up then. */
export type Send = (request: Request) => Promise<Response>;

export class PracticeClient {
	readonly #send: Send;
	readonly #renew: () => Promise<string>;
	#token: string;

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
		this.#token = await this.#renew();
		return this.#sendWith(this.#token, request);
	}

	/** Sends a copy, so that the request itself can be sent again. */
	#sendWith(token: string, request: Request): Promise<Response> {
		const copy = request.clone();
		copy.headers.set("authorization", `Bearer ${token}`);
		return this.#send(copy);
	}
}
