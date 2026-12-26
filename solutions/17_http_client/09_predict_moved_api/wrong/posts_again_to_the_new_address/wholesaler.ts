// Wrong: whoever controls the Location header gets the order, the password and the key
// Caught by: the password and the key do not travel to another address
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
	});
	await res.body?.cancel();
	if (res.redirected) return placeOrder({ base: res.url, password, apiKey }, order);
	if (!res.ok) throw new Error(`POST /orders: ${res.status}`);
}

/** The price list, as text. */
export async function prices(base: string): Promise<string> {
	const res = await fetch(new URL("/prices", base));
	if (!res.ok) throw new Error(`GET /prices: ${res.status}`);
	return res.text();
}
