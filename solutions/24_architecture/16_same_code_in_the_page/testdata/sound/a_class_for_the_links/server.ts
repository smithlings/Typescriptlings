import names from "./articles.json" with { type: "json" };
import { type Basket, Links } from "./link.ts";

export function mailText(basket: Basket): string {
	return `Your basket is waiting for you: ${new Links(process.env.SHOP_URL ?? "", names).make(basket)}`;
}
