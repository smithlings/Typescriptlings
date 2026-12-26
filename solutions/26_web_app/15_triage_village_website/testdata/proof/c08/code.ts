import { html } from "hono/html";

function nothingFound(words: string) {
	const address = `/archive?q=${encodeURIComponent(words)}`;
	return html`<p>We found nothing for ${words}. <a href="${address}">Look in the archive</a></p>`;
}

export { nothingFound };
