// Sound: each call is a row that is only added to, so you can still read next month who asked when, and how it ended
import type { DatabaseSync } from "node:sqlite";

export type Ask = () => Promise<string>;

const MAX_MS = 10 * 60 * 1000;

const SCHEMA = `
	CREATE TABLE IF NOT EXISTS calls (
		night TEXT NOT NULL,
		number INTEGER NOT NULL,
		began INTEGER NOT NULL,
		failed INTEGER NOT NULL DEFAULT 0,
		PRIMARY KEY (night, number)
	) STRICT;
	CREATE TABLE IF NOT EXISTS tours (night TEXT PRIMARY KEY, tours TEXT NOT NULL) STRICT`;

export class NightRoutes {
	readonly #db: DatabaseSync;
	readonly #now: () => number;

	constructor(db: DatabaseSync, now: () => number) {
		this.#db = db;
		this.#now = now;
		db.exec(SCHEMA);
	}

	async run(night: string, ask: Ask): Promise<void> {
		if (this.tours(night) !== undefined) return;
		const last = this.#db.prepare("SELECT * FROM calls WHERE night = ? ORDER BY number DESC LIMIT 1").get(night);
		if (last !== undefined && last.failed === 0 && Number(last.began) + MAX_MS > this.#now()) return;
		// Two servers can both come this far. The primary key lets one of them have the next number.
		// A slow server may have saved its tours since we looked, so the INSERT looks once more.
		const number = Number(last?.number ?? 0) + 1;
		const added = this.#db.prepare(
			`INSERT OR IGNORE INTO calls (night, number, began)
			SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM tours WHERE night = ?)`,
		);
		if (added.run(night, number, this.#now(), night).changes === 0) return;
		let tours: string;
		try {
			tours = await ask();
		} catch (error) {
			this.#db.prepare("UPDATE calls SET failed = 1 WHERE night = ? AND number = ?").run(night, number);
			throw error;
		}
		this.#db.prepare("INSERT OR IGNORE INTO tours (night, tours) VALUES (?, ?)").run(night, tours);
	}

	tours(night: string): string | undefined {
		return this.#db.prepare("SELECT tours FROM tours WHERE night = ?").get(night)?.tours as string | undefined;
	}
}
