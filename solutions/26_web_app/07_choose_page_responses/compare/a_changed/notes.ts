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
import { setCookie } from "hono/cookie";
import { html } from "hono/html";

type Html = ReturnType<typeof html>;

type Cookie = { name: string; value: string };

/**
 * Every handler returns what to send; serve is the one place that sends it.
 * A redirect has no body, and cookies must be set before the redirect.
 */
type Page =
	{ kind: "page"; status: 200 | 404 | 422; body: Html; cookies?: Cookie[] } | { kind: "redirect"; location: string; cookies?: Cookie[] };

const listPage = (notes: readonly string[], error = "") =>
	html`<ul>${notes.map((n) => html`<li>${n}</li>`)}</ul>${error === "" ? "" : html`<p class="error">${error}</p>`}`;
const showPage = (note: string) => html`<h1>Note</h1><p>${note}</p>`;
const missingPage = (id: string) => html`<h1>Not found</h1><p>There is no note ${id}.</p>`;

function serve(c: Context, page: Page): Response | Promise<Response> {
	for (const cookie of page.cookies ?? []) {
		setCookie(c, cookie.name, cookie.value, { httpOnly: true, path: "/" });
	}
	if (page.kind === "redirect") return c.redirect(page.location, 303);
	return c.html(page.body, page.status);
}

export function createApp(...notes: string[]): Hono {
	const list = (error = ""): Page => ({
		kind: "page",
		status: error === "" ? 200 : 422,
		body: listPage(notes, error),
	});
	const add = (text: string): Page => {
		if (text === "") return list("write something first");
		notes.push(text);
		return { kind: "redirect", location: `/notes/${notes.length}`, cookies: [{ name: "flash", value: "added" }] };
	};
	const show = (id: string): Page => {
		const note = notes[Number(id) - 1];
		if (note === undefined) return { kind: "page", status: 404, body: missingPage(id) };
		return { kind: "page", status: 200, body: showPage(note) };
	};

	const app = new Hono();
	app.get("/notes", (c) => serve(c, list()));
	app.post("/notes", async (c) => serve(c, add(String((await c.req.parseBody()).text ?? "").trim())));
	app.get("/notes/:id", (c) => serve(c, show(c.req.param("id"))));
	return app;
}
