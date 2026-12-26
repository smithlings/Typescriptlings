// Wrong: whoever finds the lock taken goes on without the new tables
// Caught by: stage 3: two servers start together with an empty database
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	db.exec("CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY) STRICT");
	const isDone = db.prepare("SELECT id FROM migrations WHERE id = ?");
	for (const step of steps.toSorted((a, b) => a.id - b.id)) {
		try {
			db.exec("BEGIN IMMEDIATE");
		} catch {
			return; // the other server is doing it
		}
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
