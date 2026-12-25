// Sound: keeps the name that counts in the loan, and the wrong ones in a table of their own. The usual question reads one table, and a correction has to write both
import type { DatabaseSync } from "node:sqlite";
export interface Loan {
	id: number;
	person: string;
	from: string;
	to: string | null;
	was: string[];
}
export class ToolStock {
	readonly #db: DatabaseSync;
	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(`
			CREATE TABLE IF NOT EXISTS tools (name TEXT PRIMARY KEY) STRICT;
			CREATE TABLE IF NOT EXISTS loans (id INTEGER PRIMARY KEY, tool TEXT NOT NULL REFERENCES tools (name), person TEXT NOT NULL, from_day TEXT NOT NULL, to_day TEXT) STRICT;
			CREATE TABLE IF NOT EXISTS wrong_names (id INTEGER PRIMARY KEY, loan_id INTEGER NOT NULL REFERENCES loans (id), person TEXT NOT NULL, until_day TEXT NOT NULL) STRICT;
		`);
	}
	add(tool: string): void {
		this.#db.prepare("INSERT INTO tools (name) VALUES (?)").run(tool);
	}
	lend(tool: string, person: string, day: string): void {
		const { changes } = this.#db
			.prepare(
				"INSERT INTO loans (tool, person, from_day) SELECT name, ?, ? FROM tools WHERE name = ? AND NOT EXISTS (SELECT 1 FROM loans WHERE tool = ? AND to_day IS NULL)",
			)
			.run(person, day, tool, tool);
		if (changes !== 1) throw new Error(`${tool} cannot be lent`);
	}
	bringBack(tool: string, day: string): void {
		const { changes } = this.#db.prepare("UPDATE loans SET to_day = ? WHERE tool = ? AND to_day IS NULL").run(day, tool);
		if (changes !== 1) throw new Error(`${tool} is not out`);
	}
	onShelf(): string[] {
		const sql = "SELECT name FROM tools WHERE name NOT IN (SELECT tool FROM loans WHERE to_day IS NULL) ORDER BY name";
		return this.#db
			.prepare(sql)
			.all()
			.map((row) => String(row.name));
	}
	whoHad(tool: string, day: string, seenOn = "9999-12-31"): string[] {
		// The first name that was still in the book on that evening, or the one that is right today.
		const sql = `SELECT coalesce((SELECT w.person FROM wrong_names w WHERE w.loan_id = l.id AND w.until_day > ? ORDER BY w.id LIMIT 1), l.person) AS name
			FROM loans l WHERE tool = ? AND from_day <= ? AND (to_day IS NULL OR to_day >= ?) ORDER BY id`;
		return this.#db
			.prepare(sql)
			.all(seenOn, tool, day, day)
			.map((row) => String(row.name));
	}
	history(tool: string): Loan[] {
		const rows = this.#db.prepare("SELECT * FROM loans WHERE tool = ? ORDER BY id").all(tool);
		return rows.map((row) => ({
			id: Number(row.id),
			person: String(row.person),
			from: String(row.from_day),
			to: row.to_day === null ? null : String(row.to_day),
			was: this.#db
				.prepare("SELECT person FROM wrong_names WHERE loan_id = ? ORDER BY id")
				.all(Number(row.id))
				.map((r) => String(r.person)),
		}));
	}
	correct(id: number, person: string, day: string): void {
		const row = this.#db.prepare("SELECT person FROM loans WHERE id = ?").get(id);
		if (row === undefined) throw new Error(`there is no loan ${id}`);
		this.#db.exec("BEGIN");
		try {
			this.#db.prepare("INSERT INTO wrong_names (loan_id, person, until_day) VALUES (?, ?, ?)").run(id, String(row.person), day);
			this.#db.prepare("UPDATE loans SET person = ? WHERE id = ?").run(person, id);
			this.#db.exec("COMMIT");
		} catch (error) {
			this.#db.exec("ROLLBACK");
			throw error;
		}
	}
}
