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
}

function page(notices: readonly Notice[], error = ""): Html {
	return html`<h1>Notices</h1>
<ul>${notices.map((n) => html`<li><b>${n.author}</b> ${n.text}</li>`)}</ul>
<p>${error}</p>
<form method="post" action="/board"><textarea name="text"></textarea><button>Pin it up</button></form>`;
}

export function createApp({ board, nameOf }: Deps): Hono {
	const app = new Hono();
	app.use(csrf());

	app.get("/board", (c) => c.html(page(board.all())));

	app.post("/board", async (c) => {
		const author = nameOf(c.req.raw);
		if (author === undefined) return c.text("Sign in first.", 401);

		const text = String((await c.req.parseBody()).text ?? "").trim();
		if (text === "") return c.html(page(board.all(), "Write something first."), 422);

		board.add({ author, text });
		return c.html(page(board.all()));
	});
	return app;
}
