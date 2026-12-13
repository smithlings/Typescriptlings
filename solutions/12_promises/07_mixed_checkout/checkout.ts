// Price a cart: look up prices and stock together, refuse items that are out
// of stock, and if a lookup fails, fail the checkout with context.
//
// TODO:
//  1. Run both lookups at once with Promise.all (02).
//  2. Wrap a lookup failure as Error("price cart", { cause }) (10_errors),
//     which needs the rejection to happen inside the try (04).
export interface Catalog {
	prices(skus: readonly string[]): Promise<Map<string, number>>;
	stock(skus: readonly string[]): Promise<Map<string, number>>;
}

export type Priced = { ok: true; totalCents: number } | { ok: false; outOfStock: string[] };

export async function priceCart(catalog: Catalog, cart: ReadonlyMap<string, number>): Promise<Priced> {
	const skus = [...cart.keys()];
	let prices: Map<string, number>;
	let stock: Map<string, number>;
	try {
		[prices, stock] = await Promise.all([catalog.prices(skus), catalog.stock(skus)]);
	} catch (err) {
		throw new Error("price cart", { cause: err });
	}
	const outOfStock = skus.filter((sku) => (stock.get(sku) ?? 0) < cart.get(sku)!);
	if (outOfStock.length > 0) return { ok: false, outOfStock };
	let totalCents = 0;
	for (const [sku, quantity] of cart) totalCents += (prices.get(sku) ?? 0) * quantity;
	return { ok: true, totalCents };
}
