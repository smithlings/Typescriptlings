// Sound: keeps the wrong names as a JSON list in the loan itself. There is no second table to join, but SQL can hardly search in the list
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
			CREATE TABLE IF NOT EXISTS loans (id INTEGER PRIMARY KEY, tool TEXT NOT NULL REFERENCES tools (name), person TEXT NOT NULL, from_day TEXT NOT NULL, to_day TEXT, was TEXT NOT NULL DEFAULT '[]') STRICT;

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
		const sql = "SELECT person, was FROM loans WHERE tool = ? AND from_day <= ? AND (to_day IS NULL OR to_day >= ?) ORDER BY id";
		const rows = this.#db.prepare(sql).all(tool, day, day);
		return rows.map((row) => wrongNames(row.was).find((wrong) => wrong.until > seenOn)?.person ?? String(row.person));
	}
	history(tool: string): Loan[] {
		const rows = this.#db.prepare("SELECT * FROM loans WHERE tool = ? ORDER BY id").all(tool);
		return rows.map((row) => ({
			id: Number(row.id),
			person: String(row.person),
			from: String(row.from_day),
			to: row.to_day === null ? null : String(row.to_day),
			was: wrongNames(row.was).map((wrong) => wrong.person),
		}));
	}
	correct(id: number, person: string, day: string): void {
		const { changes } = this.#db
			.prepare("UPDATE loans SET was = json_insert(was, '$[#]', json_object('person', person, 'until', ?)), person = ? WHERE id = ?")
			.run(day, person, id);
		if (changes !== 1) throw new Error(`there is no loan ${id}`);
	}
}

/** The names that were wrong, each with the day on which it was corrected. Only this class writes them. */
function wrongNames(column: unknown): { person: string; until: string }[] {
	return JSON.parse(String(column));
}
