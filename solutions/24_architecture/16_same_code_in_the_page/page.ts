// Runs in the browser.
import { type Basket, basketLines, basketLink, type Shop } from "./link.ts";

/** The server writes this into the page, so it is there from the start. */
export type { Shop };

/** The button "Share": the link to the basket. */
export function share(basket: Basket, shop: Shop): string {
	return basketLink(basket, shop);
}

/** The page that a link opens: what is in the basket. */
export function show(link: string, shop: Shop): string[] {
	return basketLines(link, shop);
}
