// Sound: takes the lock once for all steps, with a savepoint for each, so a failed step takes nothing else with it. Everybody else waits until the last one is done
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	db.exec("PRAGMA busy_timeout = 5000");
	db.exec("BEGIN EXCLUSIVE");
	try {
		db.exec("CREATE TABLE IF NOT EXISTS schema_steps (id INTEGER PRIMARY KEY)");
		const last = Number(db.prepare("SELECT max(id) AS id FROM schema_steps").get()?.id ?? Number.NEGATIVE_INFINITY);
		for (const step of steps.filter((s) => s.id > last).sort((a, b) => a.id - b.id)) {
			db.exec("SAVEPOINT step");
			try {
				db.exec(step.sql);
				db.prepare("INSERT INTO schema_steps VALUES (?)").run(step.id);
			} catch (err) {
				db.exec("ROLLBACK TO step");
				throw err;
			}
			db.exec("RELEASE step");
		}
	} finally {
		if (db.isTransaction) db.exec("COMMIT");
	}
}
