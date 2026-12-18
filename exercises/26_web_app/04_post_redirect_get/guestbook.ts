// I AM NOT DONE

// A page that answers a POST is the browser's last request. Reload it and
// the browser offers to send the form again: a second entry, a second
// payment. Back and forward do the same. The cure is to answer a POST that
// worked with a redirect, so the page the user ends up on came from a GET
// that is safe to repeat. That is Post/Redirect/Get. 303 See Other means
// "fetch this other URL with GET"; 302 is older and less exact about the
// method.
//
// A POST that failed is different: it answers with the form and its errors
// (exercise 03), because nothing was saved and there is nothing to reload.
//
// Done when: on the app from `createApp`, a good POST /guestbook is
// answered so that the browser's next request is a GET of /guestbook, which
// lists the entry; an empty message is still answered with 422.
import { Hono } from "hono";
import { html } from "hono/html";

function listPage(entries: readonly string[], error = ""): ReturnType<typeof html> {
	return html`<h1>Guestbook</h1>
<ul>${entries.map((e) => html`<li>${e}</li>`)}</ul>
${error === "" ? "" : html`<p class="error">${error}</p>`}
<form method="post" action="/guestbook"><input name="message"><button>Sign</button></form>`;
}

export function createApp(): Hono {
	const entries: string[] = [];
	const app = new Hono();
	app.get("/guestbook", (c) => c.html(listPage(entries)));
	app.post("/guestbook", async (c) => {
		const message = String((await c.req.parseBody()).message ?? "").trim();
		if (message === "") return c.html(listPage(entries, "Write a message first."), 422);
		entries.push(message);
		return c.html(listPage(entries));
	});
	return app;
}
