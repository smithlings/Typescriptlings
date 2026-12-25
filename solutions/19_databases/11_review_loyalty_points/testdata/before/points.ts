// The loyalty points of a café. Only the program at the till opens this file, and it is
// one process.
import type { DatabaseSync } from "node:sqlite";

export const SCHEMA = `
	CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT;
	CREATE TABLE entries (
		id INTEGER PRIMARY KEY,
		member_id INTEGER NOT NULL REFERENCES members (id),
		points INTEGER NOT NULL,
		-- "ok", or "void" for a sale that was taken back. The old till, in use until May, left this empty.
		status TEXT
	) STRICT;
	-- The codes stand on a roll of printed cards beside the till. A new roll can repeat a code.
	CREATE TABLE vouchers (code TEXT PRIMARY KEY, member_id INTEGER NOT NULL REFERENCES members (id)) STRICT;
`;

export class Points {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
	}

	join(name: string): number {
		return Number(this.#db.prepare("INSERT INTO members (name) VALUES (?)").run(name).lastInsertRowid);
	}

	/** One point for each euro. */
	collect(memberId: number, points: number): void {
		this.#db.prepare("INSERT INTO entries (member_id, points, status) VALUES (?, ?, 'ok')").run(memberId, points);
	}

	balance(memberId: number): number {
		const rows = this.#db.prepare("SELECT points, status FROM entries WHERE member_id = ?").all(memberId);
		let total = 0;
		for (const row of rows) if (row.status !== "void") total += Number(row.points);
		return total;
	}

	/** The line on the display when a member shows the card. */
	greeting(memberId: number): string {
		return `You have ${this.balance(memberId)} points.`;
	}
}
