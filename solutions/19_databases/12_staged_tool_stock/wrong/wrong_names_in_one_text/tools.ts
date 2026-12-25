// Wrong: joins the wrong names with a comma, so "Miller, Ann" becomes two people
// Caught by: stage 3: a name is one name, also with a comma or a quote in it
import type { DatabaseSync } from "node:sqlite";
export interface Loan {
	id: number;
	/** The name that counts. */
	person: string;
	from: string;
	/** null while the tool is out. */
	to: string | null;
	/** The names that turned out to be wrong, the first one first. */
	was: string[];
}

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
	-- What a person's name was changed to, and when. The first name stays in loans.
	CREATE TABLE IF NOT EXISTS corrections (
		id INTEGER PRIMARY KEY,
		loan_id INTEGER NOT NULL REFERENCES loans (id),
		person TEXT NOT NULL,
		made_on TEXT NOT NULL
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

	/** Every loan of the tool, the first one first. */
	history(tool: string): Loan[] {
		const corrected = this.#db.prepare("SELECT person FROM corrections WHERE loan_id = ? ORDER BY id");
		return this.#db
			.prepare("SELECT id, person, lent_on, back_on FROM loans WHERE tool = ? ORDER BY id")
			.all(tool)
			.map((row) => {
				const id = Number(row.id);
				const was = [row, ...corrected.all(id)].map((entry) => String(entry.person));
				const person = was.pop() ?? "";
				const text = was.join(", ");
				return { id, person, from: String(row.lent_on), to: row.back_on === null ? null : String(row.back_on), was: text === "" ? [] : text.split(", ") };
			});
	}

	/** Somebody else had the tool, and `day` is when we wrote that down. */
	correct(loanId: number, person: string, day: string): void {
		const loan = this.#db.prepare("SELECT id FROM loans WHERE id = ?").get(loanId);
		if (loan === undefined) throw new Error(`there is no loan ${loanId}`);
		this.#db.prepare("INSERT INTO corrections (loan_id, person, made_on) VALUES (?, ?, ?)").run(loanId, person, day);
	}

	/** Everyone who had the tool on that day, by the names that were written down on the evening of `seenOn`. */
	whoHad(tool: string, day: string, seenOn = "9999-12-31"): string[] {
		const corrected = this.#db.prepare("SELECT person FROM corrections WHERE loan_id = ? AND made_on <= ? ORDER BY id DESC LIMIT 1");
		return this.#db
			.prepare(`SELECT id, person FROM loans
				WHERE tool = ? AND lent_on <= ? AND (back_on IS NULL OR back_on >= ?)
				ORDER BY id`)
			.all(tool, day, day)
			.map((row) => String((corrected.get(Number(row.id), seenOn) ?? row).person));
	}
}
