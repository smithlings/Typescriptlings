import assert from "node:assert/strict";
import { test } from "node:test";
import { Browser } from "./browser.ts";
import { type Recipe, recipeApp } from "./recipes.ts";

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

test("stage 1: the page starts with a box and all recipes", async () => {
	const browser = await visitor();
	assert.equal(browser.shown().text, "");
	assert.deepEqual(found(browser), names);
});

test("stage 1: a word finds the recipes that have it in their name", async () => {
	const browser = await visitor();
	for (const [word, expected] of [
		["soup", ["Tomato soup", "Peanut soup", "Onion soup"]],
		["  SOUP ", ["Tomato soup", "Peanut soup", "Onion soup"]],
		["soup tomato", []],
		["c & c", ["Mac & Cheese"]],
		["pizza", []],
		// Characters with a meaning in a regular expression or in SQL are only characters here.
		["(", []],
		["t.m", []],
		["%", []],
		["_", []],
		["", names],
	] as const) {
		await browser.send({ text: word });
		assert.deepEqual(found(browser), expected, `the word is ${JSON.stringify(word)}`);
	}
});

test("stage 1: the word is still in the box", async () => {
	const browser = await visitor();
	for (const word of ["soup", "bread & butter", 'my "best" <b>soup</b>', "50% + more #1"]) {
		await browser.send({ text: word });
		assert.equal(browser.shown().text, word);
	}
});

test("stage 1: what people type is text, and never a part of the page", async () => {
	const browser = await visitor();
	// A visitor sends the address to somebody else, and what is in it would run on that page.
	const word = `'"></title></textarea><club-spy onload="alert(1)">`;
	await browser.send({ text: word });
	assert.equal(browser.has("club-spy"), false, `the page has the tag from the box: ${word}`);
	assert.equal(browser.shown().text, word);
	const name = "Fish <club-spy> & chips";
	const other = await visitor(recipeApp([{ name, minutes: 20, diets: [] }]));
	assert.equal(other.has("club-spy"), false, "the page has the tag from the name of a recipe");
	assert.ok(other.items()[0]?.startsWith(name), `the name is "${name}", and the page shows "${other.items()[0]}"`);
});

test("stage 1: two visitors at the same time", async () => {
	const app = recipeApp(recipes);
	const [ada, ben] = [await visitor(app), await visitor(app)];
	await ada.send({ text: "soup" });
	await ben.send({ text: "bread" });
	assert.equal(ada.shown().text, "soup");
	assert.deepEqual(found(ben), ["Bread & Butter", "Hummus & Bread"]);
	const cleo = await visitor(app);
	assert.deepEqual([cleo.shown().text, found(cleo)], ["", names], "somebody who has just come has looked for nothing yet");
});
