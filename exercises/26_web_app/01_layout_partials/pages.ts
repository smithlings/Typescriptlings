// I AM NOT DONE

// Every page of a site shares a layout (head, nav, footer) and each page
// fills in the middle. With hono/html the pieces, or partials,
// are functions that return HTML, and the html`...` tag escapes every value
// placed in it, so a user name with "<" in it shows as text instead of
// becoming markup. The tag knows which values are already HTML because they
// carry a mark:
//
//	const footer = html`<footer>${year}</footer>`;
//	html`<body>${footer}</body>`; // footer is inserted as markup
//
// A partial that loses that mark shows up on the page as visible tags.
//
// Done when: `homePage` and `aboutPage` render inside `layout`, the
// `nav` partial appears as links (not as text), and a user name in the nav
// is escaped.
import { html } from "hono/html";

export type Html = ReturnType<typeof html>;

/** The links at the top of every page, with the signed-in user if any. */
export function nav(user: string | undefined): string {
	const account = user === undefined ? `<a href="/login">Sign in</a>` : `<span>Signed in as ${user}</span>`;
	return `<nav><a href="/">Home</a> <a href="/about">About</a> ${account}</nav>`;
}
export function layout(title: string, user: string | undefined, body: Html): Html {
	return html`<!doctype html>
<html lang="en">
<head><title>${title} - Notes</title></head>
<body>${nav(user)}<main>${body}</main></body>
</html>`;
}

export function homePage(user: string | undefined): Html {
	return layout("Home", user, html`<h1>Your notes</h1>`);
}

export function aboutPage(user: string | undefined): Html {
	return layout("About", user, html`<h1>About</h1><p>Notes keeps your notes.</p>`);
}
