// A response's status is for machines: browsers' history, crawlers,
// monitoring, scripts, tests. Its body is for people. A page that says
// "not found" while the status says 200 OK is a soft 404: a search engine
// indexes it as a real note, a script reads it as a success, and an alert
// on 404 rates never fires. Hono's response helpers send 200 unless they
// are told otherwise.
//
//	c.status(201);
//	return c.json(order);
//
// Done when: the app from `createApp` answers GET /notes/:id for a note
// that does not exist with 404 and the "There is no note" page, and notes
// that do exist still get 200.
import type { Context } from "hono";
import { Hono } from "hono";
import { html } from "hono/html";

type Html = ReturnType<typeof html>;

/** Every handler returns what to send; serve is the one place that sends it. */
type Page = { status: 200 | 404; body: Html };

const listPage = (notes: readonly string[]) => html`<ul>${notes.map((n) => html`<li>${n}</li>`)}</ul>`;
const showPage = (note: string) => html`<h1>Note</h1><p>${note}</p>`;
const missingPage = (id: string) => html`<h1>Not found</h1><p>There is no note ${id}.</p>`;

function serve(c: Context, page: Page): Response | Promise<Response> {
	return c.html(page.body, page.status);
}

export function createApp(...notes: string[]): Hono {
	const list = (): Page => ({ status: 200, body: listPage(notes) });
	const show = (id: string): Page => {
		const note = notes[Number(id) - 1];
		if (note === undefined) return { status: 404, body: missingPage(id) };
		return { status: 200, body: showPage(note) };
	};

	const app = new Hono();
	app.get("/notes", (c) => serve(c, list()));
	app.get("/notes/:id", (c) => serve(c, show(c.req.param("id"))));
	return app;
}
