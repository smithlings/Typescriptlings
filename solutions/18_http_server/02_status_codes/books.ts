// A status code is part of the answer, and clients act on it before they
// read the body: a 200 with { "error": "not found" } is cached, retried and
// counted as a success. Use the code that says what happened:
//
//	200 OK          a read that found something
//	201 Created     a POST that made something, with a Location header
//	204 No Content  done, nothing to send back
//	400 / 404 / 409 the client's request was wrong, missing, or conflicts
//
// In Hono, c.json(body, status) sets both, c.header(name, value) adds a
// header, and c.req.param("id") reads a route parameter.
//
// Done when: `booksApp` answers a found book with 200, a missing one with
// 404, and a created one with 201 and a Location header pointing at it.
import { Hono } from "hono";

export interface Book {
	id: string;
	title: string;
}

export function booksApp(books: Map<string, Book>): Hono {
	const app = new Hono();

	app.get("/books/:id", (c) => {
		const book = books.get(c.req.param("id"));
		if (book === undefined) return c.json({ error: "book not found" }, 404);
		return c.json(book, 200);
	});

	app.post("/books", (c) => {
		const id = `b${books.size + 1}`;
		const book = { id, title: "Untitled" };
		books.set(id, book);
		c.header("location", `/books/${id}`);
		return c.json(book, 201);
	});

	return app;
}
