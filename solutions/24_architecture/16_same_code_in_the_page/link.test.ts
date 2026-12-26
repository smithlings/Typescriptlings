import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { test } from "node:test";
import { promisify } from "node:util";
import type { Basket } from "./link.ts";
import type { Shop } from "./page.ts";

// If you have Bun, `bun test link.test.ts` in this folder runs the same tests there. Nobody has to.

process.env.SHOP_URL = "https://bakery.example.com";
const { mailText } = await import("./server.ts");

const shop: Shop = { url: "https://test.example.com", names: { p1: "Mohnsemmel", r2: "Roggenbrot", c3: "Kirschkuchen" } };
const basket = (customer: string, items: Record<string, number> = { p1: 2 }): Basket => ({ customer, items });

/** The link as the server has made it from the beginning. */
const oldLink = (address: string, b: Basket): string => `${address}/basket?b=${Buffer.from(JSON.stringify(b)).toString("base64url")}`;

type Call = ["share", Basket, Shop] | ["show", string, Shop];

/** Calls the functions of page.ts in the stand-in. Each result is JSON, or the text of the error. */
async function inThePage(...calls: Call[]): Promise<string[]> {
	const { SHOP_URL: _, ...env } = process.env;
	const { stdout } = await promisify(execFile)(process.execPath, ["stand_in.ts", JSON.stringify(calls)], { cwd: import.meta.dirname, env });
	const answer: { results: string[] } | { broken: string } = JSON.parse(stdout);
	if ("broken" in answer) assert.fail(`page.ts does not even load in the browser: ${answer.broken}`);
	return answer.results;
}

const customers = ["Ada", "Zoë", "Łukasz", "さくら", "Ben 🎂", "a?b>c~d", "x".repeat(3000)];

test("the page makes the link to a basket", async () => {
	const [link] = await inThePage(["share", basket("Ada", { p1: 2, c3: 1 }), shop]);
	assert.equal(link, JSON.stringify(oldLink(shop.url, basket("Ada", { p1: 2, c3: 1 }))));
});

test("the page shows what is behind a link from an old mail", async () => {
	const link = "https://bakery.example.com/basket?b=eyJjdXN0b21lciI6IlpvZSIsIml0ZW1zIjp7InAxIjoyLCJyMiI6MX19";
	assert.deepEqual(await inThePage(["show", link, shop]), [JSON.stringify(["For Zoe", "2 x Mohnsemmel", "1 x Roggenbrot"])]);
});

test("names with letters and signs of every kind survive on the page", async () => {
	const links = await inThePage(...customers.map((c): Call => ["share", basket(c), shop]));
	const wrong = customers.filter((c, i) => links[i] !== JSON.stringify(oldLink(shop.url, basket(c))));
	assert.deepEqual(wrong, [], "for these customers the link of the page is not the one that the server makes");

	const pages = await inThePage(...customers.map((c): Call => ["show", oldLink(shop.url, basket(c)), shop]));
	assert.deepEqual(
		pages,
		customers.map((c) => JSON.stringify([`For ${c}`, "2 x Mohnsemmel"])),
	);
});

test("the server sends the same mails as before", () => {
	for (const c of customers) {
		assert.equal(mailText(basket(c)), `Your basket is waiting for you: ${oldLink("https://bakery.example.com", basket(c))}`);
	}
});

test("an article that the shop does not have is an error, on both sides", async () => {
	const strange = basket("Ada", { p1: 1, z9: 1 });
	assert.throws(() => mailText(strange), /z9/);
	const [shared] = await inThePage(["share", strange, shop]);
	const [shown] = await inThePage(["show", oldLink(shop.url, strange), shop]);
	for (const result of [shared, shown]) assert.match(result ?? "", /^Error: .*z9/);
});
