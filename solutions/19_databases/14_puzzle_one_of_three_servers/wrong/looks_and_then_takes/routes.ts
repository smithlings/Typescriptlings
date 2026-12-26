// Wrong: two servers look at the same moment, and both see that nobody is working
// Caught by: two servers begin at the same moment, and one of them asks
import type { DatabaseSync } from "node:sqlite";

export type Ask = () => Promise<string>;

const MAX_MS = 10 * 60 * 1000;

/** `turn` counts the calls of a night. Nobody else can begin one before `until`. */
const SCHEMA = `
	CREATE TABLE IF NOT EXISTS nights (
		night TEXT PRIMARY KEY,
		turn INTEGER NOT NULL,
		until INTEGER NOT NULL,
		tours TEXT
	) STRICT`;

export class NightRoutes {
	readonly #db: DatabaseSync;
	readonly #now: () => number;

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
	#begin(night: string): number | undefined {
		const now = this.#now();
		const seen = this.#db.prepare("SELECT tours, until FROM nights WHERE night = ?").get(night);
		if (seen !== undefined && (seen.tours !== null || Number(seen.until) > now)) return undefined;
		const row = this.#db
			.prepare(
				`INSERT INTO nights (night, turn, until) VALUES (?, 1, ?)
				ON CONFLICT (night) DO UPDATE SET turn = turn + 1, until = excluded.until
				RETURNING turn`,
			)
			.get(night, now + MAX_MS);
		return row === undefined ? undefined : Number(row.turn);
	}
}
