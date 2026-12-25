// Wrong: the word waits in a variable of the server, and a visitor sees what somebody else has searched for
// Caught by: two visitors search at the same time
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
	let word = "";
	app.get("/guestbook", (c) => c.html(listPage(entries)));
	app.get("/guestbook/found", (c) => c.html(listPage(entries.filter((entry) => entry.includes(word)))));
	app.post("/guestbook", async (c) => {
		const message = String((await c.req.parseBody()).message ?? "").trim();
		if (message === "") return c.html(listPage(entries, "Write a message first."), 422);
		entries.push(message);
		return c.redirect("/guestbook", 303);
	});
	app.post("/guestbook/search", async (c) => {
		word = String((await c.req.parseBody()).word ?? "").trim();
		return c.redirect("/guestbook/found", 303);
	});
	return app;
}
