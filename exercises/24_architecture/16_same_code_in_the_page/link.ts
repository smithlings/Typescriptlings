// I AM NOT DONE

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
import { readFileSync } from "node:fs";

export interface Basket {
	customer: string;
	/** How many of each article, by its id. */
	items: Record<string, number>;
}

const names: Record<string, string> = JSON.parse(readFileSync(new URL("./articles.json", import.meta.url), "utf8"));

function nameOf(id: string): string {
	const name = Object.hasOwn(names, id) ? names[id] : undefined;
	if (name === undefined) throw new Error(`the shop has no article "${id}"`);
	return name;
}

/** The link that opens this basket. */
export function basketLink(basket: Basket): string {
	for (const id of Object.keys(basket.items)) nameOf(id);
	const code = Buffer.from(JSON.stringify(basket)).toString("base64url");
	return `${process.env.SHOP_URL}/basket?b=${code}`;
}

/** What the page shows for a link: who it is for, and a line for each article. */
export function basketLines(link: string): string[] {
	const code = new URL(link).searchParams.get("b") ?? "";
	const basket: Basket = JSON.parse(Buffer.from(code, "base64url").toString());
	return [`For ${basket.customer}`, ...Object.entries(basket.items).map(([id, count]) => `${count} x ${nameOf(id)}`)];
}
