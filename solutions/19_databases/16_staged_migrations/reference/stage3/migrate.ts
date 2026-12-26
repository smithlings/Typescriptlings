import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

/** Brings the database up to date. The program calls it at every start, before anything else. */
export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	db.exec("CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY) STRICT");
	const isDone = db.prepare("SELECT id FROM migrations WHERE id = ?");
	for (const step of steps.toSorted((a, b) => a.id - b.id)) {
		// The lock comes before the question, so the answer stays true until COMMIT.
		db.exec("BEGIN IMMEDIATE");
		try {
			if (isDone.get(step.id) === undefined) {
				db.exec(step.sql);
				db.prepare("INSERT INTO migrations (id) VALUES (?)").run(step.id);
			}
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw err;
		}
	}
}
