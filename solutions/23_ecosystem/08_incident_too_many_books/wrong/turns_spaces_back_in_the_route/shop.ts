// Wrong: the route guesses that a space was a +, and `Sinn & Form` stays cut off
// Caught by: a click on Sinn & Form shows the magazine and no novel
import { Hono } from "hono";
import { validator } from "hono/validator";
import { type Book, Catalog } from "./catalog.ts";
import { bookPage, resultPage } from "./pages.ts";

const PER_PAGE = 20;

export function shopApp(books: readonly Book[]): Hono {
	const catalog = new Catalog(books);
	const app = new Hono();

	app.get("/books/:id", (c) => {
		const book = catalog.book(c.req.param("id"));
		return book === undefined ? c.text("We do not have this book.", 404) : c.html(bookPage(book));
	});

	app.get(
		"/search",
		validator("query", (query, c) => {
			const { q = "", page = "1" } = query;
			if (typeof q !== "string" || q.trim() === "") return c.text("Please type a word to search for.", 400);
			if (typeof page !== "string" || !/^[1-9]\d{0,3}$/.test(page)) return c.text("There is no such page.", 400);
			return { term: q.replace(/ {2}$/, "++"), page: Number(page) };
		}),
		(c) => {
			const { term, page } = c.req.valid("query");
			const found = catalog.search(term);
			const start = (page - 1) * PER_PAGE;
			return c.html(
				resultPage({
					term,
					page,
					total: found.length,
					books: found.slice(start, start + PER_PAGE),
					more: found.length > start + PER_PAGE,
				}),
			);
		},
	);

	return app;
}
