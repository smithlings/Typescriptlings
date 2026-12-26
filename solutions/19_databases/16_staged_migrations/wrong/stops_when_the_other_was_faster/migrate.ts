// Wrong: when the other server was faster at one step, it leaves all other steps to that server as well
// Caught by: stage 3: the second server does only the first steps, and the first server does the rest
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
			const claim = db.prepare("INSERT INTO migrations (id) VALUES (?) ON CONFLICT DO NOTHING").run(step.id);
			if (claim.changes === 1) db.exec(step.sql);
			db.exec("COMMIT");
			if (claim.changes === 0) return;
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw err;
		}
	}
}
