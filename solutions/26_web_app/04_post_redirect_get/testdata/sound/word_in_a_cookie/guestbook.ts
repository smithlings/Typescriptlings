// Sound: the word goes into a cookie and the search redirects too, so a reload does not even ask the visitor. Two tabs share the last word
import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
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
	app.get("/guestbook/found", (c) => {
		const word = getCookie(c, "word") ?? "";
		return c.html(listPage(entries.filter((entry) => entry.includes(word))));
	});
	app.post("/guestbook", async (c) => {
		const message = String((await c.req.parseBody()).message ?? "").trim();
		if (message === "") return c.html(listPage(entries, "Write a message first."), 422);
		entries.push(message);
		return c.redirect("/guestbook", 303);
	});
	app.post("/guestbook/search", async (c) => {
		const word = String((await c.req.parseBody()).word ?? "").trim();
		setCookie(c, "word", word, { httpOnly: true, sameSite: "Lax", path: "/guestbook" });
		return c.redirect("/guestbook/found", 303);
	});
	return app;
}
