// Sound: takes the form as a POST and leads to an address that the server has written. It can tidy that address up first, for one request more
// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// A cooking club puts its recipes on the web. The first version has one page: a box for
// a word, a button, and the recipes with this word in their name.
//
// The tests read your page like a small browser (browser.ts). They fill in your form,
// send it the way it says, follow a redirect and keep cookies. So the form is yours: its names,
// its method and its address.
//
// Done when: the app from `recipeApp` passes the tests of every stage, seen through the
// `Browser` in browser.ts.
// - `/` has one form with one box for text. Before the first search it shows every `Recipe`.
// - Each recipe that is found is an `<li>` that begins with its name, in the order of the list.
// - Capital letters and spaces around the word do not matter.
// - The word stays in the box, whatever characters it has.
// - What one visitor looks for changes nothing for another one.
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
	app.post("/", async (c) => {
		const body = await c.req.formData();
		return c.redirect(addressOf({ word: String(body.get("q") ?? ""), diets: body.getAll("diet").map(String) }), 303);
	});
	app.get("/", (c) => {
		const search = { word: c.req.query("q") ?? "", diets: DIETS.filter((diet) => c.req.queries("diet")?.includes(diet)) };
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
