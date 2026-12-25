// Wrong: the row says who has the tool now, and each loan writes over the one before
// Caught by: stage 2: who had it on a day in the past
import type { DatabaseSync } from "node:sqlite";

const SCHEMA = `
	CREATE TABLE IF NOT EXISTS tools (name TEXT PRIMARY KEY, person TEXT, lent_on TEXT) STRICT;
`;

export class ToolStock {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
		db.exec(SCHEMA);
	}

	/** The shop has bought a tool, and it goes on the shelf. */
	add(tool: string): void {
		this.#db.prepare("INSERT INTO tools (name) VALUES (?)").run(tool);
	}

	lend(tool: string, person: string, day: string): void {
		const { changes } = this.#db
			.prepare("UPDATE tools SET person = ?, lent_on = ? WHERE name = ? AND person IS NULL")
			.run(person, day, tool);
		if (changes === 0) throw new Error(`${tool} is not on the shelf`);
	}

	bringBack(tool: string, _day: string): void {
		const { changes } = this.#db.prepare("UPDATE tools SET person = NULL, lent_on = NULL WHERE name = ? AND person IS NOT NULL").run(tool);
		if (changes === 0) throw new Error(`${tool} is not out`);
	}

	onShelf(): string[] {
		return this.#db.prepare("SELECT name FROM tools WHERE person IS NULL ORDER BY name").all().map((row) => String(row.name));
	}

	whoHad(tool: string, day: string): string[] {
		return this.#db.prepare("SELECT person FROM tools WHERE name = ? AND lent_on <= ?").all(tool, day).map((row) => String(row.person));
	}
}
