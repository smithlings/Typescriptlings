// Wrong: the price list has no secrets and changes nothing, so following the move is fine
// Caught by: the price list is still found after the move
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
	await res.body?.cancel();
	if (!res.ok) throw new Error(`POST /orders: ${res.status}`);
}

/** The price list, as text. */
export async function prices(base: string): Promise<string> {
	const res = await fetch(new URL("/prices", base), { redirect: "error" });
	if (!res.ok) throw new Error(`GET /prices: ${res.status}`);
	return res.text();
}
