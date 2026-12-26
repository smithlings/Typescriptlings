import { html, raw } from "hono/html";

function resultPage(word: string, notices: readonly string[]) {
	const found = notices.filter((notice) => notice.includes(word));
	const items = found.map((notice) => html`<li>${raw(notice.replaceAll(word, `<mark>${word}</mark>`))}</li>`);
	return html`<h1>${found.length} notices with "${word}"</h1><ul>${items}</ul>`;
}

export { resultPage };
