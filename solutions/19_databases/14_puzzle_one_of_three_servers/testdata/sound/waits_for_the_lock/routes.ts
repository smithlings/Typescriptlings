// Sound: waits up to two seconds when another server holds the lock, so tours that have cost 30 euros are not lost to "database is locked"
import type { DatabaseSync, StatementSync } from "node:sqlite";

export type Ask = () => Promise<string>;
const TEN = 10 * 60 * 1000;

export class NightRoutes {
	readonly #db: DatabaseSync;
	readonly #now: () => number;
	readonly #done: StatementSync;
	readonly #last: StatementSync;
	readonly #add: StatementSync;
	readonly #drop: StatementSync;
	readonly #save: StatementSync;
	constructor(db: DatabaseSync, now: () => number) {
		this.#db = db;
		this.#now = now;
		db.exec("PRAGMA busy_timeout = 2000");
		db.exec("CREATE TABLE IF NOT EXISTS attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, night TEXT, began INTEGER)");
		db.exec("CREATE TABLE IF NOT EXISTS tours (night TEXT PRIMARY KEY, text TEXT NOT NULL)");
		this.#done = db.prepare("SELECT text FROM tours WHERE night = ?");
		this.#last = db.prepare("SELECT id, began FROM attempts WHERE night = ? ORDER BY id DESC LIMIT 1");
		this.#add = db.prepare("INSERT INTO attempts (night, began) VALUES (?, ?)");
		this.#drop = db.prepare("DELETE FROM attempts WHERE id = ?");
		this.#save = db.prepare(
			"INSERT OR IGNORE INTO tours SELECT night, ? FROM attempts WHERE id = ? AND id = (SELECT max(id) FROM attempts WHERE night = ?)",
		);
	}
	async run(night: string, ask: Ask): Promise<void> {
		const id = this.#claim(night);
		if (id === undefined) return;
		let text: string;
		try {
			text = await ask();
		} catch (error) {
			this.#drop.run(id);
			throw error;
		}
		this.#save.run(text, id, night);
	}
	#claim(night: string): number | bigint | undefined {
		this.#db.exec("BEGIN IMMEDIATE");
		try {
			const last = this.#last.get(night);
			const free = this.#done.get(night) === undefined && (last === undefined || this.#now() - Number(last.began) >= TEN);
			const id = free ? this.#add.run(night, this.#now()).lastInsertRowid : undefined;
			this.#db.exec("COMMIT");
			return id;
		} catch (error) {
			this.#db.exec("ROLLBACK");
			throw error;
		}
	}
	tours(night: string): string | undefined {
		return this.#done.get(night)?.text as string | undefined;
	}
}
