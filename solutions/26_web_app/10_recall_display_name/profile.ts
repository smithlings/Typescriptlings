// The profile page of a small community site. A member picks a display
// name that is shown on every post, so the form allows at most 12
// characters, as the label next to the field promises. A bad name comes
// back with 422 and what was typed; a good one is saved and the browser is
// sent on with 303. The page escapes everything it prints.
//
// Members from all over the world have started to complain that the form
// refuses names that fit the promise. An idea from an earlier chapter is
// wrong somewhere in this code; the web parts are right.
//
// Done when: the app from `createApp` accepts every display name of 1 to 12
// characters as a person counts them, refuses longer or empty ones with
// 422, and shows the saved name on GET /profile.
import { Hono } from "hono";
import { html } from "hono/html";

const maxLength = 12;
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

function visibleLength(text: string): number {
	return [...graphemes.segment(text)].length;
}

function profileForm(name: string, error: string): ReturnType<typeof html> {
	return html`<h1>Profile</h1>
${error === "" ? "" : html`<p class="error">${error}</p>`}
<form method="post" action="/profile">
<label>Display name (at most ${maxLength} characters) <input name="name" value="${name}"></label>
<button>Save</button>
</form>`;
}

export function createApp(): Hono {
	let saved = "";
	const app = new Hono();
	app.get("/profile", (c) => c.html(profileForm(saved, "")));
	app.post("/profile", async (c) => {
		const name = String((await c.req.parseBody()).name ?? "").trim();
		const length = visibleLength(name);
		if (length === 0 || length > maxLength) {
			return c.html(profileForm(name, `Use 1 to ${maxLength} characters.`), 422);
		}
		saved = name;
		return c.redirect("/profile", 303);
	});
	return app;
}
