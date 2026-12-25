// Sound: the box stands outside of the form and names it with `form`, so the page can put it anywhere, for example into a menu at the top
import { Hono } from "hono";
import { html, raw } from "hono/html";

export const DIETS = ["vegan", "gluten free", "no nuts"] as const;

export interface Recipe {
	name: string;
	minutes: number;
	/** The diets that the recipe is right for. */
	diets: readonly (typeof DIETS)[number][];
}

const esc = (t: string) =>
	t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&#34;").replaceAll("'", "&#x27;");
const same = (text: string) => text.trim().toLowerCase();
export function recipeApp(recipes: readonly Recipe[]): Hono {
	const app = new Hono();
	const address = (q: string, diets: readonly string[]) => `/?${new URLSearchParams([["q", q], ...diets.map((d) => ["diet", d])])}`;
	app.get("/", (c) => {
		const q = c.req.query("q") ?? "";
		const wanted = c.req.queries("diet") ?? [];
		const diets = DIETS.filter((d) => wanted.includes(d));
		const found = recipes.filter((r) => same(r.name).includes(same(q)) && diets.every((d) => r.diets.includes(d)));
		return c.html(html`<!doctype html><html lang="en"><body><h1>Recipes</h1>
<label>Word <input form="find" type="search" name="q" value="${raw(esc(q))}"></label>
<form id="find" action="/">
${DIETS.map((d) => html`<label><input type="checkbox" name="diet" value="${d}" ${diets.includes(d) ? "checked" : ""}> ${d}</label>`)}
<button>Search</button></form>
${diets.map(
	(d) =>
		html`<a href="${address(
			q,
			diets.filter((x) => x !== d),
		)}"><span>without</span> <b>${d}</b></a>`,
)}
<ul>${found.map((r) => html`<li>${r.name}, ${r.minutes} minutes</li>`)}</ul></body></html>`);
	});
	return app;
}
