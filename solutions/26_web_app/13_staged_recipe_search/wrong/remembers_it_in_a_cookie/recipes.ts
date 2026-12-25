// Wrong: the visitor sees the right page, and the friend has no such cookie
// Caught by: stage 3: the address of a search opens the same page for a friend
import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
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
	app.post("/", async (c) => {
		const body = await c.req.formData();
		setCookie(c, "search", new URLSearchParams([...body].map(([name, value]) => [name, String(value)])).toString());
		return c.redirect("/", 303);
	});
	app.get("/", (c) => {
		const saved = new URLSearchParams(getCookie(c, "search") ?? "");
		const search = { word: saved.get("q") ?? "", diets: saved.getAll("diet") };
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
