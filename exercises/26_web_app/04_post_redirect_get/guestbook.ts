// I AM NOT DONE

// A page that answers a POST is the browser's last request. Reload it and
// the browser offers to send the form again: a second entry, a second
// payment. Back and forward do the same. The cure is to answer with a
// redirect, so the page the user ends up on came from a GET that is safe to
// repeat. That is Post/Redirect/Get. 303 See Other means "fetch this other
// URL with GET"; 302 is older and less exact about the method.
//
// This page has two forms, one for signing and one for finding entries. Both
// use POST, the second so that the word does not end up in the address.
//
// A POST that failed is different: it answers with the form and its errors
// (exercise 03), because nothing was saved and there is nothing to reload.
//
// Done when: on the app from `createApp`, a visitor who has sent either form
// can reload the page they see, and nothing is saved again; after signing they
// see /guestbook with their entry, and after a search the entries with the
// word in them; an empty message is still answered with 422.
import { Hono } from "hono";
import { html } from "hono/html";

function listPage(entries: readonly string[], error = ""): ReturnType<typeof html> {
	return html`<h1>Guestbook</h1>
<ul>${entries.map((e) => html`<li>${e}</li>`)}</ul>
${error === "" ? "" : html`<p class="error">${error}</p>`}
<form method="post" action="/guestbook"><input name="message"><button>Sign</button></form>
<form method="post" action="/guestbook/search"><input name="word"><button>Find</button></form>`;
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
	app.post("/guestbook/search", async (c) => {
		const word = String((await c.req.parseBody()).word ?? "").trim();
		return c.html(listPage(entries.filter((entry) => entry.includes(word))));
	});
	return app;
}
