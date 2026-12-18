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
import { Hono } from "hono";
import { setCookie } from "hono/cookie";
import { html } from "hono/html";

const listPage = (notes: readonly string[], error = "") =>
	html`<ul>${notes.map((n) => html`<li>${n}</li>`)}</ul>${error === "" ? "" : html`<p class="error">${error}</p>`}`;
const showPage = (note: string) => html`<h1>Note</h1><p>${note}</p>`;
const missingPage = (id: string) => html`<h1>Not found</h1><p>There is no note ${id}.</p>`;

export function createApp(...notes: string[]): Hono {
	const app = new Hono();
	app.get("/notes", (c) => c.html(listPage(notes)));
	app.post("/notes", async (c) => {
		const text = String((await c.req.parseBody()).text ?? "").trim();
		if (text === "") return c.html(listPage(notes, "write something first"), 422);
		notes.push(text);
		setCookie(c, "flash", "added", { httpOnly: true, path: "/" });
		return c.redirect(`/notes/${notes.length}`, 303);
	});
	app.get("/notes/:id", (c) => {
		const id = c.req.param("id");
		const note = notes[Number(id) - 1];
		if (note === undefined) return c.html(missingPage(id), 404);
		return c.html(showPage(note));
	});
	return app;
}
