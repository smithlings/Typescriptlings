// Wrong: when the power fails between COMMIT and the note, the step runs twice
// Caught by: stage 2: the power fails after any statement, and the next start does what is left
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
	for (const step of steps.toSorted((a, b) => a.id - b.id)) {
		if (done.has(step.id)) continue;
		db.exec("BEGIN IMMEDIATE");
		try {
			db.exec(step.sql);
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw err;
		}
		db.prepare("INSERT INTO migrations (id) VALUES (?)").run(step.id);
	}
}
