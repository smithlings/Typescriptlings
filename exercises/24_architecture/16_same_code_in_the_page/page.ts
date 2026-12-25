// Runs in the browser.
import { type Basket, basketLines, basketLink } from "./link.ts";

/** The server writes this into the page, so it is there from the start. */
export interface Shop {
	/** The address of the shop, without a slash at the end. */
	url: string;
	/** The name of each article, by its id, in the language of the page. */
	names: Record<string, string>;
}

/** The button "Share": the link to the basket. */
export function share(basket: Basket, shop: Shop): string {
	void shop;
	return basketLink(basket);
}

/** The page that a link opens: what is in the basket. */
export function show(link: string, shop: Shop): string[] {
	void shop;
	return basketLines(link);
}
