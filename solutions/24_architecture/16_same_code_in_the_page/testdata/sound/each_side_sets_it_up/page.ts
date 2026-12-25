import { type Basket, basketLines, basketLink, useShop } from "./link.ts";

export interface Shop {
	url: string;
	names: Record<string, string>;
}

export function share(basket: Basket, shop: Shop): string {
	useShop(shop);
	return basketLink(basket);
}

export function show(link: string, shop: Shop): string[] {
	useShop(shop);
	return basketLines(link);
}
