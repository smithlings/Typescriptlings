// Wrong: cuts the step at each semicolon, also inside a text
// Caught by: stage 1: a new release brings new steps, and only those run
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

/** Brings the database up to date. The program calls it at every start, before anything else. */
export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	db.exec("CREATE TABLE IF NOT EXISTS steps_done (id INTEGER PRIMARY KEY) STRICT");
	const done = db.prepare("SELECT 1 FROM steps_done WHERE id = ?");
	const note = db.prepare("INSERT INTO steps_done VALUES (?)");
	for (const { id, sql } of steps.toSorted((a, b) => a.id - b.id)) {
		db.exec("BEGIN IMMEDIATE");
		try {
			if (done.get(id) === undefined) {
				for (const one of sql.split(";")) if (one.trim()) db.exec(one);
				note.run(id);
			}
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw new Error(`step ${id} failed`, { cause: err });
		}
	}
}
