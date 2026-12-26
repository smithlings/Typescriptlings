// Wrong: counts code points, so one family emoji counts as five characters
// Caught by: bad note bodies are refused with 400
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

function parseText(value: unknown): string | undefined {
	if (typeof value !== "object" || value === null || !("text" in value) || typeof value.text !== "string") return undefined;
	const length = [...value.text.trim()].length;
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
