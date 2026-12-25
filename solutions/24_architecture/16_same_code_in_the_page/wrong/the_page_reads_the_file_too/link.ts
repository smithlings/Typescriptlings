// Wrong: the names of the server are in every page, in one language
// Caught by: the page shows what is behind a link from an old mail
import articles from "./articles.json" with { type: "json" };

export interface Basket {
	customer: string;
	/** How many of each article, by its id. */
	items: Record<string, number>;
}

/** What the links need to know. The server and the page each bring their own. */
export interface Shop {
	/** The address of the shop, without a slash at the end. */
	url: string;
	/** The name of each article, by its id, in the language of the reader. */
	names: Record<string, string>;
}

function nameOf(id: string, _shop: Shop): string {
	const names: Record<string, string> = articles;
	const name = Object.hasOwn(names, id) ? names[id] : undefined;
	if (name === undefined) throw new Error(`the shop has no article "${id}"`);
	return name;
}

/** The link that opens this basket. */
export function basketLink(basket: Basket, shop: Shop): string {
	for (const id of Object.keys(basket.items)) nameOf(id, shop);
	const bytes = new TextEncoder().encode(JSON.stringify(basket));
	return `${shop.url}/basket?b=${bytes.toBase64({ alphabet: "base64url", omitPadding: true })}`;
}

/** What the page shows for a link: who it is for, and a line for each article. */
export function basketLines(link: string, shop: Shop): string[] {
	const code = new URL(link).searchParams.get("b") ?? "";
	const basket: Basket = JSON.parse(new TextDecoder().decode(Uint8Array.fromBase64(code, { alphabet: "base64url" })));
	return [`For ${basket.customer}`, ...Object.entries(basket.items).map(([id, count]) => `${count} x ${nameOf(id, shop)}`)];
}
