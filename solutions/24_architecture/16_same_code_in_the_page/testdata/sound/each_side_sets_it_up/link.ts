// Sound: the module is told about the shop before the first call
interface Shop {
	url: string;
	names: Record<string, string>;
}

let current: Shop | undefined;
export const useShop = (shop: Shop): void => {
	current = shop;
};
export interface Basket {
	customer: string;
	/** How many of each article, by its id. */
	items: Record<string, number>;
}

function nameOf(id: string): string {
	const names = current?.names ?? {};
	const name = Object.hasOwn(names, id) ? names[id] : undefined;
	if (name === undefined) throw new Error(`the shop has no article "${id}"`);
	return name;
}

/** The link that opens this basket. */
export function basketLink(basket: Basket): string {
	for (const id of Object.keys(basket.items)) nameOf(id);
	const bytes = new TextEncoder().encode(JSON.stringify(basket));
	return `${current?.url}/basket?b=${bytes.toBase64({ alphabet: "base64url", omitPadding: true })}`;
}

/** What the page shows for a link: who it is for, and a line for each article. */
export function basketLines(link: string): string[] {
	const code = new URL(link).searchParams.get("b") ?? "";
	const basket: Basket = JSON.parse(new TextDecoder().decode(Uint8Array.fromBase64(code, { alphabet: "base64url" })));
	return [`For ${basket.customer}`, ...Object.entries(basket.items).map(([id, count]) => `${count} x ${nameOf(id)}`)];
}
