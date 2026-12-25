// Wrong: the row holds the name of the server, and a server can have two calls open
// Caught by: a late error does not end the call of the same server
import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

export type Ask = () => Promise<string>;

const MAX_MS = 10 * 60 * 1000;

/** `turn` counts the calls of a night. Nobody else can begin one before `until`. */
const SCHEMA = `
	CREATE TABLE IF NOT EXISTS nights (
		night TEXT PRIMARY KEY,
		turn TEXT NOT NULL,
		until INTEGER NOT NULL,
		tours TEXT
	) STRICT`;

export class NightRoutes {
	readonly #db: DatabaseSync;
	readonly #now: () => number;
	readonly #name = randomUUID();

	constructor(db: DatabaseSync, now: () => number) {
		this.#db = db;
		this.#now = now;
		db.exec(SCHEMA);
	}

	async run(night: string, ask: Ask): Promise<void> {
		const turn = this.#begin(night);
		if (turn === undefined) return;
		let tours: string;
		try {
			tours = await ask();
		} catch (error) {
			// Only our own turn ends here. After ten minutes somebody else may have the next one.
			this.#db.prepare("UPDATE nights SET until = 0 WHERE night = ? AND turn = ?").run(night, turn);
			throw error;
		}
		this.#db.prepare("UPDATE nights SET tours = ? WHERE night = ? AND tours IS NULL").run(tours, night);
	}

	tours(night: string): string | undefined {
		const tours = this.#db.prepare("SELECT tours FROM nights WHERE night = ?").get(night)?.tours;
		return typeof tours === "string" ? tours : undefined;
	}

	/** Takes the next turn in one statement, so nobody can come in between. Gives undefined if it is not our turn. */
	#begin(night: string): string | undefined {
		const now = this.#now();
		const row = this.#db
			.prepare(
				`INSERT INTO nights (night, turn, until) VALUES (?, ?, ?)
				ON CONFLICT (night) DO UPDATE SET turn = excluded.turn, until = excluded.until
				WHERE tours IS NULL AND until <= ?
				RETURNING turn`,
			)
			.get(night, this.#name, now + MAX_MS, now);
		return row === undefined ? undefined : String(row.turn);
	}
}
