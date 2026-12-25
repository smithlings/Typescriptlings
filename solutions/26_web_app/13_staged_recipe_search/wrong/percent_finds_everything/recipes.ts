// Wrong: % and _ are wildcards, as they would be in SQL without an escape
// Caught by: stage 1: a word finds the recipes that have it in their name
import { Hono } from "hono";
import { html } from "hono/html";

export const DIETS = ["vegan", "gluten free", "no nuts"] as const;

export interface Recipe {
	name: string;
	minutes: number;
	/** The diets that the recipe is right for. */
	diets: readonly (typeof DIETS)[number][];
}

const same = (text: string) => text.trim().toLowerCase();
export function recipeApp(recipes: readonly Recipe[]): Hono {
	const app = new Hono();
	const address = (q: string, diets: readonly string[]) => `/?${new URLSearchParams([["q", q], ...diets.map((d) => ["diet", d])])}`;
	app.get("/", (c) => {
		const q = c.req.query("q") ?? "";
		const wanted = c.req.queries("diet") ?? [];
		const diets = DIETS.filter((d) => wanted.includes(d));
		const found = recipes.filter((r) => new RegExp(same(q).replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&").replaceAll("%", ".*").replaceAll("_", "."), "i").test(r.name) && diets.every((d) => r.diets.includes(d)));
		return c.html(html`<!doctype html><html lang="en"><body><h1>Recipes</h1>
<form action="/"><label>Word <input type="search" name="q" value="${q}"></label>
${DIETS.map((d) => html`<label><input type="checkbox" name="diet" value="${d}" ${diets.includes(d) ? "checked" : ""}> ${d}</label>`)}
<button>Search</button></form>
${diets.map((d) => html`<a href="${address(q, diets.filter((x) => x !== d))}">without ${d}</a>`)}
<ul>${found.map((r) => html`<li>${r.name}, ${r.minutes} minutes</li>`)}</ul></body></html>`);
	});
	return app;
}
