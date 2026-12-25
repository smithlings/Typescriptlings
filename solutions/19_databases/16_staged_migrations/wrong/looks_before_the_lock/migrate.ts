// Wrong: reads what is done, and only then takes the lock. By then the other server has done it
// Caught by: stage 3: two servers start together with an empty database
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
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw err;
		}
	}
}
