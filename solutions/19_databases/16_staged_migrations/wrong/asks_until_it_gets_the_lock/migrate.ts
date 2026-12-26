// Wrong: tries again inside `migrate`, without an end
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
		while (!db.isTransaction) {
			try {
				db.exec("BEGIN IMMEDIATE");
			} catch {
				// locked, once more
			}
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
