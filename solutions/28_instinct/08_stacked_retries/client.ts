export interface RetryOptions {
	attempts: number;
	delayMs: number;
}

/** Calls fn up to `attempts` times, waiting delayMs between tries. */
export async function withRetry<T>(fn: () => Promise<T>, { attempts, delayMs }: RetryOptions): Promise<T> {
	let lastError: unknown;
	for (let attempt = 1; attempt <= attempts; attempt++) {
		try {
			return await fn();
		} catch (err) {
			lastError = err;
			if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, delayMs));
		}
	}
	throw lastError;
}

/** Sends one charge request to the payment gateway and returns its charge id. */
export type Transport = (invoiceId: string, cents: number) => Promise<string>;

export class GatewayClient {
	readonly #send: Transport;

	constructor(send: Transport) {
		this.#send = send;
	}

	/** Charges with up to 3 tries, 200 ms apart, for a flaky network. */
	charge(invoiceId: string, cents: number): Promise<string> {
		return withRetry(() => this.#send(invoiceId, cents), { attempts: 3, delayMs: 200 });
	}
}
