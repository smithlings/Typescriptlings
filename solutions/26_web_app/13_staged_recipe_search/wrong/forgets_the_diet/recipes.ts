// Wrong: the page is right, and the form shows "all" again
// Caught by: stage 2: the form keeps the diet when only the word changes
import { Hono } from "hono";
import { html } from "hono/html";

export const DIETS = ["vegan", "gluten free", "no nuts"] as const;

export interface Recipe {
	name: string;
	minutes: number;
	/** The diets that the recipe is right for. */
	diets: readonly (typeof DIETS)[number][];
}

/** What somebody looks for. An empty diet stands for all recipes. */
interface Search {
	word: string;
	diet: string;
}

function matches(recipe: Recipe, { word, diet }: Search): boolean {
	return recipe.name.toLowerCase().includes(word.trim().toLowerCase()) && (diet === "" || recipe.diets.some((d) => d === diet));
}

export function recipeApp(recipes: readonly Recipe[]): Hono {
	const app = new Hono();
	app.get("/", (c) => {
		const search = { word: c.req.query("q") ?? "", diet: c.req.query("diet") ?? "" };
		const found = recipes.filter((recipe) => matches(recipe, search));
		const options = DIETS.map((diet) => html`<option value="${diet}" >${diet}</option>`);
		return c.html(html`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Recipes</title></head>
<body>
<h1>Recipes</h1>
<form action="/">
<input name="q" value="${search.word}" aria-label="Search">
<select name="diet" aria-label="Diet"><option value="">all</option>${options}</select>
<button>Search</button>
</form>
<ul>${found.map(({ name, minutes }) => html`<li>${name}, ${minutes} minutes</li>`)}</ul>
</body>
</html>`);
	});
	return app;
}
