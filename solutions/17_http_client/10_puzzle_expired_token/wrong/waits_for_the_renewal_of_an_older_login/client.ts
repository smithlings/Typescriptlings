// Wrong: when the typed login runs out too, everyone waits for the old renewal that hangs
// Caught by: the typed login expires too, and an older renewal still hangs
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
