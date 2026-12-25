// Wrong: each server knows only its own calls, so three servers ask three times
// Caught by: one server asks, and all three have the tours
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
	readonly #begun = new Map<string, number>();

	constructor(db: DatabaseSync, now: () => number) {
		this.#db = db;
		this.#now = now;
		db.exec(SCHEMA);
	}

	async run(night: string, ask: Ask): Promise<void> {
		if (this.tours(night) !== undefined || (this.#begun.get(night) ?? 0) > this.#now()) return;
		const turn = this.#now() + MAX_MS;
		this.#begun.set(night, turn);
		this.#db.prepare("INSERT OR IGNORE INTO nights (night, turn, until) VALUES (?, 1, 0)").run(night);
		let tours: string;
		try {
			tours = await ask();
		} catch (error) {
			// Only our own turn ends here. After ten minutes somebody else may have the next one.
			if (this.#begun.get(night) === turn) this.#begun.delete(night);
			throw error;
		}
		this.#db.prepare("UPDATE nights SET tours = ? WHERE night = ? AND tours IS NULL").run(tours, night);
	}

	tours(night: string): string | undefined {
		const tours = this.#db.prepare("SELECT tours FROM nights WHERE night = ?").get(night)?.tours;
		return typeof tours === "string" ? tours : undefined;
	}
}
