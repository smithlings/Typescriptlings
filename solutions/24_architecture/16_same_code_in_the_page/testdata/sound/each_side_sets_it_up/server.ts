import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { type Basket, basketLink, useShop } from "./link.ts";

useShop({
	url: process.env.SHOP_URL ?? "",
	names: JSON.parse(await readFile(join(import.meta.dirname, "articles.json"), "utf8")),
});

export const mailText = (basket: Basket): string => `Your basket is waiting for you: ${basketLink(basket)}`;
