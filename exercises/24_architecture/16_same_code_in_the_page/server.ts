// Runs on the server, in Node. SHOP_URL is set before it starts.
import { type Basket, basketLink } from "./link.ts";

/** The text of the mail to a customer who has saved a basket. */
export function mailText(basket: Basket): string {
	return `Your basket is waiting for you: ${basketLink(basket)}`;
}
