// Wrong: a quote in the word ends the box
// Caught by: stage 1: the word is still in the box
import { Hono } from "hono";
import { html, raw } from "hono/html";

export const DIETS = ["vegan", "gluten free", "no nuts"] as const;

export interface Recipe {
	name: string;
	minutes: number;
	/** The diets that the recipe is right for. */
	diets: readonly (typeof DIETS)[number][];
}

function matches(recipe: Recipe, word: string): boolean {
	return recipe.name.toLowerCase().includes(word.trim().toLowerCase());
}

export function recipeApp(recipes: readonly Recipe[]): Hono {
	const app = new Hono();
	app.get("/", (c) => {
		const word = c.req.query("q") ?? "";
		const found = recipes.filter((recipe) => matches(recipe, word));
		return c.html(html`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Recipes</title></head>
<body>
<h1>Recipes</h1>
<form action="/"><input name="q" value="${raw(word)}" aria-label="Search"><button>Search</button></form>
<ul>${found.map(({ name, minutes }) => html`<li>${name}, ${minutes} minutes</li>`)}</ul>
</body>
</html>`);
	});
	return app;
}
