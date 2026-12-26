import { html } from "hono/html";
import type { Note } from "./store.ts";

type Html = ReturnType<typeof html>;

function layout(title: string, user: string | undefined, body: Html): Html {
	const account =
		user === undefined
			? html`<a href="/login">Sign in</a>`
			: html`<form method="post" action="/logout">${user} <button>Sign out</button></form>`;
	return html`<!doctype html>
<html lang="en">
<head><title>${title} - Notes</title></head>
<body><nav><a href="/">Notes</a> ${account}</nav><main>${body}</main></body>
</html>`;
}

export function loginPage(name: string, error: string): Html {
	return layout(
		"Sign in",
		undefined,
		html`<h1>Sign in</h1>
${error === "" ? "" : html`<p class="error">${error}</p>`}
<form method="post" action="/login">
<input name="name" value="${name}"> <input name="password" type="password"> <button>Sign in</button>
</form>`,
	);
}

export function listPage(user: string, notes: readonly Note[], title = "", error = ""): Html {
	return layout(
		"Notes",
		user,
		html`<h1>Your notes</h1>
<ul>${notes.map((n) => html`<li><a href="/notes/${n.id}">${n.title}</a></li>`)}</ul>
${error === "" ? "" : html`<p class="error">${error}</p>`}
<form method="post" action="/notes"><input name="title" value="${title}"> <button>Add</button></form>`,
	);
}

export function showPage(user: string, note: Note): Html {
	return layout(
		note.title,
		user,
		html`<h1>${note.title}</h1>
<form method="post" action="/notes/${note.id}/delete"><button>Delete</button></form>`,
	);
}
