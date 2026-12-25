// Wrong: looks first and claims afterwards, with statements prepared in the constructor.
// Caught by: two servers begin at the same moment, and one of them asks
import type { DatabaseSync, StatementSync } from "node:sqlite";

export type Ask = () => Promise<string>;
const TEN = 10 * 60 * 1000;

export class NightRoutes {
	readonly #now: () => number;
	readonly #look: StatementSync;
	readonly #claim: StatementSync;
	readonly #free: StatementSync;
	readonly #save: StatementSync;
	constructor(db: DatabaseSync, now: () => number) {
		this.#now = now;
		db.exec("CREATE TABLE IF NOT EXISTS routes (night TEXT PRIMARY KEY, began INTEGER, claim TEXT, tours TEXT) STRICT");
		this.#look = db.prepare("SELECT began, tours FROM routes WHERE night = ?");
		this.#claim = db.prepare("INSERT OR REPLACE INTO routes VALUES (?, ?, ?, NULL)");
		this.#free = db.prepare("UPDATE routes SET began = 0 WHERE night = ? AND claim = ?");
		this.#save = db.prepare("UPDATE routes SET tours = ? WHERE night = ? AND tours IS NULL");
	}
	async run(night: string, ask: Ask): Promise<void> {
		const row = this.#look.get(night);
		if (row && (row.tours !== null || this.#now() - Number(row.began) < TEN)) return;
		const claim = crypto.randomUUID();
		this.#claim.run(night, this.#now(), claim);
		let tours: string;
		try {
			tours = await ask();
		} catch (error) {
			this.#free.run(night, claim);
			throw error;
		}
		this.#save.run(tours, night);
	}
	tours(night: string): string | undefined {
		return (this.#look.get(night)?.tours ?? undefined) as string | undefined;
	}
}
