// Wrong: runs the steps as they stand in the list
// Caught by: stage 1: the ids decide the order, whatever the order of the list
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	db.exec("CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY) STRICT");
	const done = new Set(
		db
			.prepare("SELECT id FROM migrations")
			.all()
			.map((row) => row.id),
	);
	for (const step of steps) {
		if (done.has(step.id)) continue;
		db.exec("BEGIN IMMEDIATE");
		try {
			db.exec(step.sql);
			db.prepare("INSERT INTO migrations (id) VALUES (?)").run(step.id);
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw err;
		}
	}
}
