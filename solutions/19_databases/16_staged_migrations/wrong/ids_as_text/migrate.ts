// Wrong: sorts the ids like words, so 10 and 100 come before 2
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
	for (const step of steps.toSorted((a, b) => (String(a.id) < String(b.id) ? -1 : 1))) {
		if (done.has(step.id)) continue;
		db.exec(step.sql);
		db.prepare("INSERT INTO migrations (id) VALUES (?)").run(step.id);
	}
}
