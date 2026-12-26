// Wrong: starts both lookups but awaits them in turn, so an early stock failure is unhandled
// Caught by: when both lookups fail, the checkout rejects once and no failure is left unhandled
export interface Catalog {
	prices(skus: readonly string[]): Promise<Map<string, number>>;
	stock(skus: readonly string[]): Promise<Map<string, number>>;
}

export type Priced = { ok: true; totalCents: number } | { ok: false; outOfStock: string[] };

export async function priceCart(catalog: Catalog, cart: ReadonlyMap<string, number>): Promise<Priced> {
	const skus = [...cart.keys()];
	let prices: Map<string, number>;
	let stock: Map<string, number>;
	const p = catalog.prices(skus);
	const s = catalog.stock(skus);
	try {
		prices = await p;
		stock = await s;
	} catch (err) {
		throw new Error("price cart", { cause: err });
	}
	const outOfStock = skus.filter((sku) => (stock.get(sku) ?? 0) < cart.get(sku)!);
	if (outOfStock.length > 0) return { ok: false, outOfStock };
	let totalCents = 0;
	for (const [sku, quantity] of cart) totalCents += (prices.get(sku) ?? 0) * quantity;
	return { ok: true, totalCents };
}
