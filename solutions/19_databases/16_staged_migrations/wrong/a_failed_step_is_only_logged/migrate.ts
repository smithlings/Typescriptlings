// Wrong: the program starts with an old database, and nobody hears of it
// Caught by: stage 2: a step that fails leaves nothing behind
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
			db.prepare("INSERT INTO migrations (id) VALUES (?)").run(step.id);
			db.exec("COMMIT");
		} catch {
			if (db.isTransaction) db.exec("ROLLBACK");
			return;
		}
	}
}
