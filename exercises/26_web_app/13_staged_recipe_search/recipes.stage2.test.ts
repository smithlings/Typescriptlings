import assert from "node:assert/strict";
import { test } from "node:test";
import { Browser } from "./browser.ts";
import { type Recipe, recipeApp } from "./recipes.ts";

// Stage 2: the club has members who eat no meat or no nuts. The form gets a
// choice for the diet, one at a time, or none. Each choice has the name of the
// diet in DIETS as its `value`. With radio buttons or a select, an empty `value` stands for all recipes.
// The page then shows the recipes that have the word and are right for the diet. The form
// keeps both, so that people can change the word and leave the diet as it is.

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

test("stage 2: a diet shows the recipes that are right for it", async () => {
	const browser = await visitor();
	assert.deepEqual(browser.shown().choices, []);
	await browser.send({ choices: ["vegan"] });
	assert.deepEqual(found(browser), ["Tomato soup", "Peanut soup", "Hummus & Bread"]);
	await browser.send({ choices: ["gluten free"] });
	assert.deepEqual(found(browser), ["Tomato soup", "Peanut soup"]);
	await browser.send({ choices: [] });
	assert.deepEqual(found(browser), names);
});

test("stage 2: word and diet count together", async () => {
	const browser = await visitor();
	await browser.send({ text: "soup", choices: ["no nuts"] });
	assert.deepEqual(found(browser), ["Tomato soup", "Onion soup"]);
});

test("stage 2: the form keeps the diet when only the word changes", async () => {
	const browser = await visitor();
	await browser.send({ text: "soup", choices: ["no nuts"] });
	assert.deepEqual(browser.shown(), { text: "soup", choices: ["no nuts"] });
	await browser.send({ text: "bread" });
	assert.deepEqual(browser.shown(), { text: "bread", choices: ["no nuts"] });
	assert.deepEqual(found(browser), ["Bread & Butter", "Hummus & Bread"]);
	await browser.send({ choices: [] });
	assert.deepEqual(browser.shown(), { text: "bread", choices: [] });
});
