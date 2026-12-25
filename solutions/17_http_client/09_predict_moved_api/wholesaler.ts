// A flower shop orders its roses through the API of a wholesaler. On Monday the
// wholesaler moved to a new address. The old one still answers, with status 301
// and the new address in the Location header. fetch goes on to that address by
// itself and gives you the answer from there, because of an option that you get
// when you say nothing:
//
//	await fetch(url, { redirect: "follow" });
//
// Since Monday no roses have come, and the shop's log has no error.
//
// Done when:
//  - `placeOrder` resolves only when the wholesaler has the `Order`. After a
//    redirect it rejects
//  - the password and the key of `Settings` go to the address in `Settings` and to
//    no other. Whether a new address can be trusted is for a person to decide
//  - `prices` still works after the move. It is public and sends no secrets.
export interface Settings {
	base: string;
	password: string;
	apiKey: string;
}

export interface Order {
	flower: string;
	stems: number;
}

export async function placeOrder({ base, password, apiKey }: Settings, order: Order): Promise<void> {
	const res = await fetch(new URL("/orders", base), {
		method: "POST",
		headers: { authorization: `Bearer ${password}`, "x-api-key": apiKey, "content-type": "application/json" },
		body: JSON.stringify(order),
		redirect: "error",
	});
	// Lets go of the answer, which nobody reads. The order is not touched.
	await res.body?.cancel();
	if (!res.ok) throw new Error(`POST /orders: ${res.status}`);
}

/** The price list, as text. */
export async function prices(base: string): Promise<string> {
	const res = await fetch(new URL("/prices", base));
	if (!res.ok) throw new Error(`GET /prices: ${res.status}`);
	return res.text();
}
