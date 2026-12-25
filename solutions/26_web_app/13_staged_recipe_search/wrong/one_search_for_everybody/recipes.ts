// Wrong: the search is kept on the server, and the next visitor finds it there
// Caught by: stage 1: two visitors at the same time
import { Hono } from "hono";
import { html } from "hono/html";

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
	let word = "";
	app.get("/", (c) => {
		word = c.req.query("q") ?? word;
		const found = recipes.filter((recipe) => matches(recipe, word));
		return c.html(html`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Recipes</title></head>
<body>
<h1>Recipes</h1>
<form action="/"><input name="q" value="${word}" aria-label="Search"><button>Search</button></form>
<ul>${found.map(({ name, minutes }) => html`<li>${name}, ${minutes} minutes</li>`)}</ul>
</body>
</html>`);
	});
	return app;
}
