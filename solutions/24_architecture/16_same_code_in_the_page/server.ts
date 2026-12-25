// Runs on the server, in Node. SHOP_URL is set before it starts.
import { readFileSync } from "node:fs";
import { type Basket, basketLink, type Shop } from "./link.ts";

function loadShop(url = process.env.SHOP_URL): Shop {
	if (url === undefined) throw new Error("SHOP_URL is not set");
	return { url, names: JSON.parse(readFileSync(new URL("./articles.json", import.meta.url), "utf8")) };
}

const shop = loadShop();

/** The text of the mail to a customer who has saved a basket. */
export function mailText(basket: Basket): string {
	return `Your basket is waiting for you: ${basketLink(basket, shop)}`;
}
