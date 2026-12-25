// Sound: writes the note first, in the transaction of the step. The note takes the lock, and whoever could not write it leaves the step alone
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	db.exec("CREATE TABLE IF NOT EXISTS done_steps (id INTEGER PRIMARY KEY, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
	const claim = db.prepare("INSERT INTO done_steps (id) VALUES (?) ON CONFLICT DO NOTHING");
	for (const step of steps.toSorted((a, b) => a.id - b.id)) {
		db.exec("BEGIN");
		try {
			if (claim.run(step.id).changes === 1) db.exec(step.sql);
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw new Error(`step ${step.id} failed`, { cause: err });
		}
	}
}
