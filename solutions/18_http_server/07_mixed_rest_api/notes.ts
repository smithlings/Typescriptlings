// A notes API, put together the way a real service is:
//
//	NoteService   the rules; throws NotFoundError (10_errors/03)
//	notesApp      the HTTP edge: safety middleware first (03), the body
//	              checked before the service sees it (05), status codes
//	              that say what happened (02), and one onError (04)
//
// A note's text is trimmed, and must be 1 to 499 characters as a person
// counts them (01_basics/05): an emoji is one character.
//
// Done when: `notesApp` with a `NoteService` creates, reads, lists and
// deletes notes with the right status codes, answers a missing note with
// 404 without logging it, refuses an invalid text with 400, answers any other
// error with a 500 that leaks nothing and logs it once, and sends the
// security headers.
import { Hono } from "hono";
import { secureHeaders } from "hono/secure-headers";
import { validator } from "hono/validator";

export class NotFoundError extends Error {
	override name = "NotFoundError";
}

export interface Note {
	id: string;
	text: string;
}

export class NoteService {
	readonly #notes = new Map<string, Note>();
	#next = 1;

	list(): Note[] {
		return [...this.#notes.values()];
	}

	get(id: string): Note {
		const note = this.#notes.get(id);
		if (note === undefined) throw new NotFoundError(`note ${id} not found`);
		return note;
	}

	create(text: string): Note {
		const note = { id: `n${this.#next++}`, text };
		this.#notes.set(note.id, note);
		return note;
	}

	delete(id: string): void {
		if (!this.#notes.delete(id)) throw new NotFoundError(`note ${id} not found`);
	}
}

const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

function parseText(value: unknown): string | undefined {
	if (typeof value !== "object" || value === null || !("text" in value) || typeof value.text !== "string") return undefined;
	const length = [...graphemes.segment(value.text.trim())].length;
	return length >= 1 && length < 500 ? value.text.trim() : undefined;
}

export function notesApp(service: NoteService, log: (err: unknown) => void): Hono {
	const app = new Hono();
	app.use(secureHeaders());

	app.get("/notes", (c) => c.json(service.list(), 200));
	app.get("/notes/:id", (c) => c.json(service.get(c.req.param("id")), 200));
	app.post(
		"/notes",
		validator("json", (value, c) => {
			const text = parseText(value);
			if (text === undefined) return c.json({ error: "text must be 1 to 499 characters" }, 400);
			return { text };
		}),
		(c) => {
			const note = service.create(c.req.valid("json").text);
			c.header("location", `/notes/${note.id}`);
			return c.json(note, 201);
		},
	);
	app.delete("/notes/:id", (c) => {
		service.delete(c.req.param("id"));
		return c.body(null, 204);
	});

	app.onError((err, c) => {
		if (err instanceof NotFoundError) return c.json({ error: err.message }, 404);
		log(err);
		return c.json({ error: "internal error" }, 500);
	});
	return app;
}
