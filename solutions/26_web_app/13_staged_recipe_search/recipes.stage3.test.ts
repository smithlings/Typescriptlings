import assert from "node:assert/strict";
import { test } from "node:test";
import { Browser } from "./browser.ts";
import { type Recipe, recipeApp } from "./recipes.ts";

// Stage 3: "I have found soups for Sunday, I will send you the page." A member copies
// the address of the page into a mail, and the friend who opens it sees the same recipes and
// the same form. Two friends come on Sunday, one vegan and one who eats no nuts, so
// people can now choose several diets, and a recipe has to be right for all of them.
// For each diet that is chosen the page has a link, such as "without vegan". It leads to
// the same search without this diet.
//
// Addresses get old, and people type them wrong. A diet that the club does not know counts as
// one that is not chosen, and it is never HTML on the page.

const recipes: Recipe[] = [
	{ name: "Tomato soup", minutes: 40, diets: ["vegan", "gluten free", "no nuts"] },
	{ name: "Mac & Cheese", minutes: 30, diets: ["no nuts"] },
	{ name: "Peanut soup", minutes: 35, diets: ["vegan", "gluten free"] },
	{ name: "Onion soup", minutes: 60, diets: ["no nuts"] },
	{ name: "Bread & Butter", minutes: 5, diets: ["no nuts"] },
	{ name: "Hummus & Bread", minutes: 15, diets: ["vegan", "no nuts"] },
];
const names = recipes.map((recipe) => recipe.name);

/** The recipes on the page: each list item that begins with one of their names. */
const found = (browser: Browser): string[] => browser.items().flatMap((item) => names.filter((name) => item.startsWith(name)).slice(0, 1));

async function visitor(app = recipeApp(recipes)): Promise<Browser> {
	const browser = new Browser(app);
	await browser.open("/");
	return browser;
}

test("stage 3: the address of a search opens the same page for a friend", async () => {
	const app = recipeApp(recipes);
	const browser = await visitor(app);
	for (const search of [
		{ text: "soup", choices: ["vegan"] },
		{ text: "bread & b", choices: [] },
		{ text: "50% + more #1", choices: ["gluten free"] },
	]) {
		await browser.send(search);
		const friend = new Browser(app);
		await friend.open(browser.address);
		assert.deepEqual(friend.shown(), search, `the friend opened ${browser.address}`);
		assert.deepEqual(found(friend), found(browser));
	}
});

test("stage 3: a recipe has to be right for all diets that are chosen", async () => {
	const app = recipeApp(recipes);
	const browser = await visitor(app);
	await browser.send({ choices: ["vegan", "no nuts"] });
	assert.deepEqual(found(browser), ["Tomato soup", "Hummus & Bread"]);
	assert.deepEqual(browser.shown().choices, ["no nuts", "vegan"], "the form shows both");
	const friend = new Browser(app);
	await friend.open(browser.address);
	assert.deepEqual(friend.shown(), browser.shown(), `the friend opened ${browser.address}`);
	assert.deepEqual(found(friend), ["Tomato soup", "Hummus & Bread"]);
	await browser.send({ text: "soup" });
	assert.deepEqual(found(browser), ["Tomato soup"]);
});

test("stage 3: a link takes one diet away and leaves the rest", async () => {
	const app = recipeApp(recipes);
	const browser = await visitor(app);
	await browser.send({ text: "& b", choices: ["vegan", "gluten free", "no nuts"] });
	assert.deepEqual(found(browser), []);
	await browser.click("without gluten free");
	assert.deepEqual([browser.shown().text, browser.shown().choices], ["& b", ["no nuts", "vegan"]]);
	assert.deepEqual(found(browser), ["Hummus & Bread"]);
	await browser.click("without vegan");
	assert.deepEqual(found(browser), ["Bread & Butter", "Hummus & Bread"]);
	const friend = new Browser(app);
	await friend.open(browser.address);
	assert.deepEqual(friend.shown(), { text: "& b", choices: ["no nuts"] });
	await browser.click("without no nuts");
	assert.deepEqual(browser.shown(), { text: "& b", choices: [] });
	await assert.rejects(browser.click("without vegan"), /there is no link/, "vegan is not chosen any more");
});

test("stage 3: an address with a diet that the club does not know", async () => {
	const app = recipeApp(recipes);
	const browser = await visitor(app);
	await browser.send({ text: "soup", choices: ["vegan"] });
	const old = browser.address.replaceAll("vegan", "raw");
	// An address that writes its diets in another way has no such word to replace.
	if (old === browser.address) return;
	const friend = new Browser(app);
	await friend.open(old);
	assert.deepEqual(friend.shown(), { text: "soup", choices: [] }, `the friend opened ${old}`);
	assert.deepEqual(found(friend), ["Tomato soup", "Peanut soup", "Onion soup"]);
	const spy = `'"></title></textarea><club-spy>`;
	for (const text of ["soup", ""]) {
		for (const known of [[], ["gluten free"]]) {
			await browser.open("/");
			await browser.send({ text, choices: ["vegan", ...known] });
			await friend.open(browser.address.replaceAll("vegan", encodeURIComponent(spy)));
			assert.equal(friend.has("club-spy"), false, `the page has the tag from its address: ${spy}`);
			assert.deepEqual(friend.shown(), { text, choices: known });
		}
	}
});
