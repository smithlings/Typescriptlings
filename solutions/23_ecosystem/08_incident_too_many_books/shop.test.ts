import assert from "node:assert/strict";
import { test } from "node:test";
import type { Book } from "./catalog.ts";
import { shopApp } from "./shop.ts";

const shelf: Book[] = [
	{ id: "1", title: "The Practice of Programming", author: "Kernighan", topics: ["C++", "C#"] },
	{ id: "2", title: "Templates", author: "Vandevoorde", topics: ["C++"] },
	{ id: "3", title: "Cooking with Onions", author: "Achterberg", topics: ["Cookery"] },
	{ id: "4", title: "Issue 3, 1968", author: "various", topics: ["Sinn & Form"] },
	{ id: "5", title: "Der Eigensinn", author: "Hesse", topics: ["Novels"] },
	{ id: "6", title: "Knitting", author: "Chandra", topics: ["100% wool", "a=b?"] },
	{ id: "7", title: "100 Scarves", author: "Cole", topics: ["wool/silk", "Žižkov", "50%50 mix"] },
	{ id: "8", title: "Prague", author: "Novák", topics: ["Žižkov", "wool/silk", "a=b?", "100% wool", "C#", "50%50 mix"] },
];

type App = ReturnType<typeof shopApp>;

/** What a browser makes of an address or a text in the page. */
const plain = (text: string): string =>
	text.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&amp;", "&");

async function open(app: App, address: string): Promise<{ links: Map<string, string>; books: string[]; total: string | undefined }> {
	const res = await app.request(address);
	const page = await res.text();
	assert.equal(res.status, 200, `GET ${address} answers ${res.status}: ${page}`);
	const links = new Map(
		Array.from(page.matchAll(/<a\b[^>]*?\shref="([^"]*)"[^>]*>(.*?)<\/a>/gs), ([, href = "", text = ""]) => [
			plain(text.replaceAll(/<[^>]*>/g, "")).trim(),
			plain(href),
		]),
	);
	const books = Array.from(page.matchAll(/<a\b[^>]*?\shref="\/books\/([^"]*)"/g), ([, id = ""]) => id);
	return { links, books, total: /(\d+) books/.exec(page)?.[1] };
}

/** Clicks on the link with this text. */
async function click(app: App, from: string, text: string) {
	const { links } = await open(app, from);
	const href = links.get(text) ?? assert.fail(`there is no link "${text}" on ${from}, only: ${[...links.keys()].join(", ")}`);
	assert.match(href, /^\/search\?/, "a search keeps its address");
	return { href, ...(await open(app, href)) };
}

test("a click on C++ shows the books on C++ and no cookery", async () => {
	assert.deepEqual((await click(shopApp(shelf), "/books/1", "C++")).books, ["1", "2"]);
});

test("a click on Sinn & Form shows the magazine and no novel", async () => {
	assert.deepEqual((await click(shopApp(shelf), "/books/4", "Sinn & Form")).books, ["4"]);
});

test("a click on any other topic shows the books with this topic", async () => {
	const app = shopApp(shelf);
	for (const book of shelf) {
		for (const topic of book.topics) {
			const wanted = shelf.filter((other) => other.topics.includes(topic)).map((other) => other.id);
			assert.deepEqual((await click(app, `/books/${book.id}`, topic)).books, wanted, `the topic ${topic}`);
		}
	}
});

test("the second page and the way back belong to the same search", async () => {
	const many = Array.from({ length: 45 }, (_, i) => ({ id: `c${i + 1}`, title: `Volume ${i + 1}`, author: "Li", topics: ["C++"] }));
	const app = shopApp([...many, ...shelf]);
	const second = await click(app, "/search?q=C%2B%2B", "Next page");
	assert.deepEqual([second.total, second.books[0], second.books.length], ["47", "c21", 20]);
	const third = await click(app, second.href, "Next page");
	assert.deepEqual(third.books, ["c41", "c42", "c43", "c44", "c45", "1", "2"]);
	const back = await click(app, third.href, "Previous page");
	assert.deepEqual(back.books, second.books);
});

test("typed into the box, a word is found with a space too many and inside a longer text", async () => {
	const app = shopApp(shelf);
	assert.deepEqual((await open(app, "/search?q=+C%2B%2B+")).books, ["1", "2"]);
	assert.deepEqual((await open(app, "/search?q=cooking+with")).books, ["3"]);
	assert.deepEqual((await open(app, "/search?q=sinn")).books, ["4", "5"]);
});
