// Wrong: the end of an older renewal clears the newer one, so one login is renewed twice
// Caught by: an older renewal that succeeds late does not bring a second one for the next login
export type Send = (request: Request) => Promise<Response>;
export class PracticeClient {
	readonly #send: Send;
	readonly #renew: () => Promise<string>;
	#token: string;
	#renewing: Promise<void> | undefined;
	constructor(send: Send, renew: () => Promise<string>, token: string) {
		this.#send = send;
		this.#renew = renew;
		this.#token = token;
	}
	signIn(token: string): void {
		this.#token = token;
		this.#renewing = undefined;
	}
	async fetch(request: Request): Promise<Response> {
		const copy = request.clone();
		const used = this.#token;
		request.headers.set("authorization", `Bearer ${used}`);
		const first = await this.#send(request);
		if (first.status !== 401) return first;
		if (this.#token === used) {
			this.#renewing ??= this.#renewOnce(used).finally(() => {
				this.#renewing = undefined;
			});
			await this.#renewing;
		}
		copy.headers.set("authorization", `Bearer ${this.#token}`);
		return this.#send(copy);
	}
	async #renewOnce(used: string): Promise<void> {
		const token = await this.#renew();
		if (this.#token === used) this.#token = token;
	}
}
