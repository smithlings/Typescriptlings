// Sound: keeps the renewal that worked together with the token it replaced, and forgets only one that failed. There is less to tidy up, and a last promise stays in memory
export type Send = (request: Request) => Promise<Response>;
export class PracticeClient {
	readonly #send: Send;
	readonly #renew: () => Promise<string>;
	#token: string;
	#renewal: { of: string; done: Promise<void> } | undefined;
	constructor(send: Send, renew: () => Promise<string>, token: string) {
		this.#send = send;
		this.#renew = renew;
		this.#token = token;
	}
	signIn(token: string): void {
		this.#token = token;
	}
	async fetch(request: Request): Promise<Response> {
		const copy = request.clone();
		const used = this.#token;
		request.headers.set("authorization", `Bearer ${used}`);
		const first = await this.#send(request);
		if (first.status !== 401) return first;
		if (this.#token === used) await this.#fresh(used);
		copy.headers.set("authorization", `Bearer ${this.#token}`);
		return this.#send(copy);
	}
	#fresh(of: string): Promise<void> {
		if (this.#renewal?.of === of) return this.#renewal.done;
		const done = this.#renew().then((token) => {
			if (this.#token === of) this.#token = token;
		});
		const mine = { of, done };
		this.#renewal = mine;
		done.catch(() => {
			if (this.#renewal === mine) this.#renewal = undefined;
		});
		return done;
	}
}
