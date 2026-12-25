// Sound: plain steps in a transaction that locks the file from the beginning, so the rule stands in TypeScript and not in one long statement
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

	/** Takes the next turn. IMMEDIATE keeps the others out from the first line on. Gives undefined if it is not our turn. */
	#begin(night: string): number | undefined {
		this.#db.exec("BEGIN IMMEDIATE");
		try {
			const now = this.#now();
			const row = this.#db.prepare("SELECT turn, until, tours FROM nights WHERE night = ?").get(night);
			const busy = row !== undefined && (row.tours !== null || Number(row.until) > now);
			const turn = Number(row?.turn ?? 0) + 1;
			if (!busy) this.#db.prepare("INSERT OR REPLACE INTO nights (night, turn, until) VALUES (?, ?, ?)").run(night, turn, now + MAX_MS);
			this.#db.exec("COMMIT");
			return busy ? undefined : turn;
		} catch (error) {
			if (this.#db.isTransaction) this.#db.exec("ROLLBACK");
			throw error;
		}
	}
}
