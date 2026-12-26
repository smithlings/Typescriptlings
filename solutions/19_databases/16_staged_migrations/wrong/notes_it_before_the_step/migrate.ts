// Wrong: when the power fails after the note, the step never runs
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
		db.prepare("INSERT INTO migrations (id) VALUES (?)").run(step.id);
		db.exec("BEGIN IMMEDIATE");
		try {
			db.exec(step.sql);
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			db.prepare("DELETE FROM migrations WHERE id = ?").run(step.id);
			throw err;
		}
	}
}
