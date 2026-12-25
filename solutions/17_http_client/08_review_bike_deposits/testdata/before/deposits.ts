// The client for the payment service, which holds a deposit on the
// customer's card while a bike is out.
export interface Deposit {
	id: string;
	bookingId: number;
	cents: number;
}

export class PaymentError extends Error {
	override name = "PaymentError";
	readonly status: number;

	constructor(status: number, path: string) {
		super(`${path}: status ${status}`);
		this.status = status;
	}
}

/** Every method stops when the caller's signal aborts. */
export class Deposits {
	readonly #base: string;
	readonly #fetch: typeof fetch;

	constructor(base: string, fetcher: typeof fetch = fetch) {
		this.#base = base;
		this.#fetch = fetcher;
	}

	/** Holds money on the customer's card. The service starts a new hold for each request. */
	async hold(bookingId: number, cents: number, signal: AbortSignal): Promise<Deposit> {
		const body = JSON.stringify({ bookingId, cents });
		const init = { method: "POST", headers: { "content-type": "application/json" }, body, signal };
		return parseDeposit(await this.#send("/deposits", init));
	}

	/** The deposit of a booking. For undefined, the desk page shows a "Take deposit" button. */
	async find(bookingId: number, signal: AbortSignal): Promise<Deposit | undefined> {
		try {
			return parseDeposit(await this.#send(`/deposits/${bookingId}`, { signal }));
		} catch (err) {
			if (err instanceof PaymentError && err.status === 404) return undefined;
			throw err;
		}
	}

	async #send(path: string, init: RequestInit): Promise<unknown> {
		const response = await this.#fetch(new URL(path, this.#base), init);
		if (!response.ok) throw new PaymentError(response.status, path);
		return response.json();
	}
}

function parseDeposit(value: unknown): Deposit {
	if (typeof value === "object" && value !== null && "id" in value && "bookingId" in value && "cents" in value) {
		const { id, bookingId, cents } = value;
		if (typeof id === "string" && typeof bookingId === "number" && typeof cents === "number") return { id, bookingId, cents };
	}
	throw new TypeError("the payment service sent something that is not a deposit");
}
