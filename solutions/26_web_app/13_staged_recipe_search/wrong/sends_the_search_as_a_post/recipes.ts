// Wrong: the form works, and the address of every search is /
// Caught by: stage 3: the address of a search opens the same page for a friend
import { Hono } from "hono";
import { html } from "hono/html";

export const DIETS = ["vegan", "gluten free", "no nuts"] as const;

export interface Recipe {
	name: string;
	minutes: number;
	/** The diets that the recipe is right for. */
	diets: readonly (typeof DIETS)[number][];
}

/** What somebody looks for. All of it stands in the address, so a search can be sent to a friend. */
interface Search {
	word: string;
	diets: string[];
}

function matches(recipe: Recipe, { word, diets }: Search): boolean {
	const right: readonly string[] = recipe.diets;
	return recipe.name.toLowerCase().includes(word.trim().toLowerCase()) && diets.every((diet) => right.includes(diet));
}

/** The address of a search, with one parameter for each diet. */
function addressOf({ word, diets }: Search): string {
	return `/?${new URLSearchParams([["q", word], ...diets.map((diet) => ["diet", diet])])}`;
}

export function recipeApp(recipes: readonly Recipe[]): Hono {
	const app = new Hono();
	app.on(["GET", "POST"], "/", async (c) => {
		const body = c.req.method === "POST" ? await c.req.formData() : new URL(c.req.url).searchParams;
		const search = { word: String(body.get("q") ?? ""), diets: body.getAll("diet").map(String) };
		const found = recipes.filter((recipe) => matches(recipe, search));
		const boxes = DIETS.map(
			(diet) =>
				html`<label><input type="checkbox" name="diet" value="${diet}" ${search.diets.includes(diet) ? "checked" : ""}> ${diet}</label>`,
		);
		const without = search.diets.map((diet) => {
			const address = addressOf({ ...search, diets: search.diets.filter((other) => other !== diet) });
			return html`<a href="${address}">without ${diet}</a>`;
		});
		return c.html(html`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Recipes</title></head>
<body>
<h1>Recipes</h1>
<form action="/" method="post">
<input name="q" value="${search.word}" aria-label="Search">
${boxes}
<button>Search</button>
</form>
<p>${without}</p>
<ul>${found.map(({ name, minutes }) => html`<li>${name}, ${minutes} minutes</li>`)}</ul>
</body>
</html>`);
	});
	return app;
}
