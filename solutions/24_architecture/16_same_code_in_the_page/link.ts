// A bakery sends each customer a link to the saved basket. link.ts makes and reads these
// links, on a server that runs in Node. Now the page in the browser gets a button "Share"
// and has to do the same, so page.ts imports link.ts. The type check is green. In
// the browser nothing works, not even the parts of the page that need no link.
//
// The language is the same everywhere: JSON, Map, Uint8Array. Many other things come from the
// place where the code runs. Some are in Node, in browsers and in Bun, such as URL, fetch and
// TextEncoder. Others only one of them brings along: a browser has `document`, and Node has
// its own modules and globals. The types of this repo describe Node, so the compiler accepts
// them all.
//
// Done when: `share` and `show` in page.ts work in a browser, and `mailText` in server.ts
// works as before.
//  - A `Basket` gives the same link on both sides, and links from old mails still open. The
//    names of customers have letters and signs of every kind in them.
//  - The address of the shop and the names of the articles come from the environment and from
//    articles.json on the server, and on the page from its `Shop`.
//  - An article that the shop does not have is an error with its id, on both sides.
//
// The three functions keep their parameters and what they return. Everything else is yours,
// link.ts above all. stand_in.ts plays the browser: it loads page.ts without what only Node has.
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

function nameOf(id: string, { names }: Shop): string {
	const name = Object.hasOwn(names, id) ? names[id] : undefined;
	if (name === undefined) throw new Error(`the shop has no article "${id}"`);
	return name;
}

/** The link that opens this basket. */
export function basketLink(basket: Basket, shop: Shop): string {
	for (const id of Object.keys(basket.items)) nameOf(id, shop);
	const bytes = new TextEncoder().encode(JSON.stringify(basket));
	// Browsers have toBase64 and fromBase64 since 2025. For older ones, btoa and atob do the same job on the bytes.
	return `${shop.url}/basket?b=${bytes.toBase64({ alphabet: "base64url", omitPadding: true })}`;
}

/** What the page shows for a link: who it is for, and a line for each article. */
export function basketLines(link: string, shop: Shop): string[] {
	const code = new URL(link).searchParams.get("b") ?? "";
	const basket: Basket = JSON.parse(new TextDecoder().decode(Uint8Array.fromBase64(code, { alphabet: "base64url" })));
	return [`For ${basket.customer}`, ...Object.entries(basket.items).map(([id, count]) => `${count} x ${nameOf(id, shop)}`)];
}
