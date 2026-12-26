// I AM NOT DONE

// SHOP-88, opened by the desk of a second-hand bookshop on Friday:
//
//	The topics under a book are links now, and I like them. But when I click on
//	"C++", I get nearly every book we have, gardening and cookery too. "Sinn & Form"
//	is a magazine, and the click shows novels with "Sinn" somewhere in the title.
//	"Jazz" and "Bauhaus" are right. Is the new index broken?
//
// What the desk and a colleague collected is in evidence.md, and all of it is true. Read it
// together with shop.ts, pages.ts, links.ts and catalog.ts. Then fill in PREDICT.md.
//
// Done when: in the app from `shopApp`, a click on a topic of a `Book` searches for exactly
// the text of that topic, whatever characters it has.
// - The search itself stays as it is. It looks for a text anywhere in the title, the author
//   and the topics, so "Java" also finds the books on JavaScript.
// - The links to the next and the previous page stay with the same search.
// - The addresses stay `/search?q=...&page=...`, and the topics stay links.
// - Somebody who types a space too many into the box still finds the book.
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
			return { term: q, page: Number(page) };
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
