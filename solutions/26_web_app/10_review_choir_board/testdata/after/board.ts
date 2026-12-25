// The notice board of a choir. Members read it and write on it.
import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { html } from "hono/html";

type Html = ReturnType<typeof html>;

export interface Notice {
	author: string;
	text: string;
}

/** Kept in memory, because every term starts with an empty board. */
export class Board {
	readonly #notices: Notice[] = [];

	add(notice: Notice): void {
		this.#notices.push(notice);
	}

	/** Every notice, the oldest first. */
	all(): Notice[] {
		return this.#notices;
	}
}

export interface Deps {
	board: Board;
	/** The name of the member who is signed in. */
	nameOf(request: Request): string | undefined;
	/** Sends a mail to every member. */
	mailAll(subject: string, text: string): Promise<void>;
}

/** Keeps the page readable. Nobody counts exactly. */
const MAX_LENGTH = 2000;

/** The text with its web addresses as links. */
function withLinks(text: string): (string | Html)[] {
	return text.split(/(\s+)/).map((word) => {
		if (!URL.canParse(word)) return word;
		return html`<a href="${word}">${word}</a>`;
	});
}

function page(notices: readonly Notice[], error = "", text = ""): Html {
	return html`<h1>Notices</h1>
<ul>${notices.map((n) => html`<li><b>${n.author}</b> ${withLinks(n.text)}</li>`)}</ul>
<p>${error}</p>
<form method="post" action="/board"><textarea name="text">${text}</textarea><button>Pin it up</button></form>`;
}

export function createApp({ board, nameOf, mailAll }: Deps): Hono {
	const app = new Hono();
	const show = (error?: string, text?: string): Html => page(board.all().reverse(), error, text);
	app.use(csrf());

	app.get("/board", (c) => c.html(show()));

	app.post("/board", async (c) => {
		const author = nameOf(c.req.raw);
		if (author === undefined) return c.text("Sign in first.", 401);

		const text = String((await c.req.parseBody()).text ?? "").trim();
		if (text === "") return c.html(show("Write something first."), 422);
		if (text.length > MAX_LENGTH) return c.html(show("That is too long for the board.", text), 422);

		board.add({ author, text });
		void mailAll(`${author} wrote on the board`, text);
		return c.redirect("/board", 303);
	});
	return app;
}
