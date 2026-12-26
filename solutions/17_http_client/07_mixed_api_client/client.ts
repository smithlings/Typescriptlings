// A small client for an orders API. Every method goes through one request
// function, so the rules live in one place:
//
//	- URLs are built with URL, never by joining strings (03).
//	- A non-2xx answer becomes an error that carries the status, so callers
//	  branch on err.status, not on the message (01, 10_errors/03).
//	- Bodies are checked before they are returned (02, 08_json).
//	- A method catches only the errors it can handle (10_errors/04).
//
// Done when: `OrdersClient` rejects every non-2xx answer with an `HttpError`
// carrying its status, `order` resolves with a checked order, and
// `orderOrUndefined` turns a 404, and nothing else, into undefined.
export class HttpError extends Error {
	override name = "HttpError";
	readonly status: number;

	constructor(method: string, url: URL, status: number) {
		super(`${method} ${url.pathname}: ${status}`);
		this.status = status;
	}
}

export interface Order {
	id: string;
	totalCents: number;
}

function isOrder(value: unknown): value is Order {
	return (
		typeof value === "object" &&
		value !== null &&
		"id" in value &&
		typeof value.id === "string" &&
		"totalCents" in value &&
		Number.isInteger(value.totalCents)
	);
}

export class OrdersClient {
	readonly #base: string;

	constructor(base: string) {
		this.#base = base;
	}

	async #request(method: string, path: string): Promise<unknown> {
		const url = new URL(path, this.#base);
		const res = await fetch(url, { method });
		if (!res.ok) {
			await res.body?.cancel();
			throw new HttpError(method, url, res.status);
		}
		return res.json();
	}

	async order(id: string): Promise<Order> {
		const data = await this.#request("GET", `/orders/${encodeURIComponent(id)}`);
		if (!isOrder(data)) throw new Error(`GET /orders/${id}: unexpected body`);
		return data;
	}

	async orderOrUndefined(id: string): Promise<Order | undefined> {
		try {
			return await this.order(id);
		} catch (err) {
			if (err instanceof HttpError && err.status === 404) return undefined;
			throw err;
		}
	}
}
