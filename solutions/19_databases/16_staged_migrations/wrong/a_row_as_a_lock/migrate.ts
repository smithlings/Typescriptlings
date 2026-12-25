// Wrong: a row says that a server is migrating. After a power cut it stays, and nobody migrates again
// Caught by: stage 2: the power fails after any statement, and the next start does what is left
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	db.exec("CREATE TABLE IF NOT EXISTS migrating (one INTEGER PRIMARY KEY) STRICT");
	try {
		db.exec("INSERT INTO migrating VALUES (1)");
	} catch (err) {
		throw new Error("database is locked", { cause: err });
	}
	try {
		db.exec("CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY) STRICT");
		const isDone = db.prepare("SELECT id FROM migrations WHERE id = ?");
		for (const step of steps.toSorted((a, b) => a.id - b.id)) {
			db.exec("BEGIN IMMEDIATE");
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
	} finally {
		db.exec("DELETE FROM migrating");
	}
}
