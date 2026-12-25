// Wrong: passes an abort on to the requests, and misses one from before the start
// Caught by: an evening that is over before the push starts
/** The price in cents of each article number. */
export type Prices = Readonly<Record<string, number>>;

export interface Shop {
	name: string;
	/** The controller of the electronic price labels in the shop. */
	url: string;
}

export interface PushOptions {
	signal: AbortSignal;
	/** Tests pass their own; the default is fetch. */
	request?: typeof fetch;
}

export class PushError extends Error {
	override name = "PushError";
	shop: string;

	constructor(shop: string, reason: string, cause?: unknown) {
		super(reason, { cause });
		this.shop = shop;
	}
}

/** Sends the prices to one shop, and rejects with a PushError when the shop did not take them. */
export async function sendPrices(shop: Shop, prices: Prices, { request = fetch, signal }: PushOptions): Promise<void> {
	const over = new AbortController();
	signal.addEventListener("abort", () => over.abort(signal.reason));
	let res: Response;
	try {
		res = await request(shop.url, {
			method: "PUT",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(prices),
			signal: over.signal,
		});
		await res.text(); // read to the end, so that the connection can be used again
	} catch (err) {
		throw new PushError(shop.name, `no answer: ${String(err)}`, err);
	}
	if (!res.ok) throw new PushError(shop.name, `status ${res.status}`);
}
