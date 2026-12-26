import { retry } from "./retry.ts";

/** Sends one request and resolves with the status of the answer. */
export type Send = (path: string, body: unknown) => Promise<number>;

/** Every request the shop makes goes through here, whatever it is for. */
export class HttpClient {
	readonly #send: Send;

	constructor(send: Send) {
		this.#send = send;
	}

	/** Posts a body. Throws when the answer is not 200. */
	async post(path: string, body: unknown): Promise<void> {
		await retry(async () => {
			const status = await this.#send(path, body);
			if (status !== 200) throw new Error(`POST ${path}: answered ${status}`);
		}, 3);
	}
}
