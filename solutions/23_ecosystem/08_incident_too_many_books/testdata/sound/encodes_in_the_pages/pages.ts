// Sound: the pages encode each word before they ask for a link, so links.ts only puts parts together. Every new page has to think of it
import { html } from "hono/html";
import type { Book } from "./catalog.ts";
import { searchLink } from "./links.ts";

export type Html = ReturnType<typeof html>;

function layout(title: string, term: string, body: Html): Html {
	return html`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${title}</title></head>
<body>
<form action="/search"><input name="q" value="${term}" aria-label="Search"><button>Search</button></form>
<main>${body}</main>
</body>
</html>`;
}

export function bookPage(book: Book): Html {
	const topics = book.topics.map((topic) => html`<li><a class="topic" href="${searchLink(encodeURIComponent(topic))}">${topic}</a></li>`);
	return layout(book.title, "", html`<h1>${book.title}</h1><p>${book.author}</p><h2>More books on</h2><ul>${topics}</ul>`);
}

export interface Results {
	term: string;
	page: number;
	total: number;
	books: Book[];
	more: boolean;
}

export function resultPage({ term, page, total, books, more }: Results): Html {
	const list = books.map((book) => html`<li><a href="/books/${book.id}">${book.title}</a></li>`);
	const previous = page > 1 ? html`<a href="${searchLink(encodeURIComponent(term), page - 1)}">Previous page</a>` : "";
	const next = more ? html`<a href="${searchLink(encodeURIComponent(term), page + 1)}">Next page</a>` : "";
	return layout(`Search: ${term}`, term, html`<p>${total} books</p><ol>${list}</ol><nav>${previous} ${next}</nav>`);
}
