// I AM NOT DONE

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
// - Capital letters and spaces around the word do not matter. Everything else counts as it was
//   typed, so "soup tomato" finds no Tomato soup, and a `.` finds only a dot.
// - The word stays in the box, whatever characters it has.
// - What somebody types, and the name of a recipe, is always text on the page and never HTML.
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

export function recipeApp(recipes: readonly Recipe[]): Hono {
	const app = new Hono();
	app.get("/", (c) => c.html(html`<h1>${recipes.length} recipes</h1>`));
	return app;
}
