import type { DatabaseSync } from "node:sqlite";

export type Note = { id: number; owner: string; title: string };

function toNote(row: Record<string, unknown>): Note {
	return { id: Number(row.id), owner: String(row.owner), title: String(row.title) };
}

/** Turns markup into harmless text, so no stored note can carry a script. */
function sanitize(text: string): string {
	return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/** Notes in SQLite. Every read and write is scoped to one owner. */
export class NoteStore {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(`CREATE TABLE IF NOT EXISTS notes (
			id INTEGER PRIMARY KEY,
			owner TEXT NOT NULL,
			title TEXT NOT NULL
		)`);
	}

	add(owner: string, title: string): number {
		const result = this.#db.prepare("INSERT INTO notes (owner, title) VALUES (?, ?)").run(owner, sanitize(title));
		return Number(result.lastInsertRowid);
	}

	list(owner: string): Note[] {
		return this.#db.prepare("SELECT id, owner, title FROM notes WHERE owner = ? ORDER BY id").all(owner).map(toNote);
	}

	find(id: number, owner: string): Note | undefined {
		const row = this.#db.prepare("SELECT id, owner, title FROM notes WHERE id = ? AND owner = ?").get(id, owner);
		return row === undefined ? undefined : toNote(row);
	}

	remove(id: number, owner: string): boolean {
		return this.#db.prepare("DELETE FROM notes WHERE id = ? AND owner = ?").run(id, owner).changes > 0;
	}
}
