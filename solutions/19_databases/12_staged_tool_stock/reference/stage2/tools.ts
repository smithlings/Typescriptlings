// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// A hardware shop lends tools for the day. Each tool has its own name, such as
// "drill 2". At the counter they write down who takes what and when it comes back,
// and look up what is on the shelf. The program is closed every evening. In the
// morning a new `ToolStock` opens the same database. The tables are yours.
//
// Done when: `ToolStock` passes the tests of every stage. A tool can be lent when it
// is on the shelf and come back when it is out. Everything else, such as a tool that
// nobody knows, is an Error and changes nothing.
import type { DatabaseSync } from "node:sqlite";

const SCHEMA = `
	CREATE TABLE IF NOT EXISTS tools (name TEXT PRIMARY KEY) STRICT;
	-- One row for each time a tool leaves the shelf. While it is out, back_on is NULL.
	CREATE TABLE IF NOT EXISTS loans (
		id INTEGER PRIMARY KEY,
		tool TEXT NOT NULL REFERENCES tools (name),
		person TEXT NOT NULL,
		lent_on TEXT NOT NULL,
		back_on TEXT
	) STRICT;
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

	/** `day` is a text such as "2026-05-03". */
	lend(tool: string, person: string, day: string): void {
		if (!this.onShelf().includes(tool)) throw new Error(`${tool} is not on the shelf`);
		this.#db.prepare("INSERT INTO loans (tool, person, lent_on) VALUES (?, ?, ?)").run(tool, person, day);
	}

	bringBack(tool: string, day: string): void {
		const { changes } = this.#db.prepare("UPDATE loans SET back_on = ? WHERE tool = ? AND back_on IS NULL").run(day, tool);
		if (changes === 0) throw new Error(`${tool} is not out`);
	}

	/** The tools that can be lent now, by name. */
	onShelf(): string[] {
		return this.#db
			.prepare("SELECT name FROM tools WHERE name NOT IN (SELECT tool FROM loans WHERE back_on IS NULL) ORDER BY name")
			.all()
			.map((row) => String(row.name));
	}

	/** Everyone who had the tool on that day, the first one first. */
	whoHad(tool: string, day: string): string[] {
		return this.#db
			.prepare(`SELECT person FROM loans
				WHERE tool = ? AND lent_on <= ? AND (back_on IS NULL OR back_on >= ?)
				ORDER BY id`)
			.all(tool, day, day)
			.map((row) => String(row.person));
	}
}
