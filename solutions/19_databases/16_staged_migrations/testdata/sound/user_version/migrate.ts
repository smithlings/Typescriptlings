// Sound: SQLite keeps one number for the program in each file, and the highest id that is done goes there. No table, but no list of what ran when
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	const version = (): number => Number(db.prepare("PRAGMA user_version").get()?.user_version);
	for (const step of steps.toSorted((a, b) => a.id - b.id)) {
		db.exec("BEGIN IMMEDIATE");
		try {
			if (step.id > version()) {
				db.exec(step.sql);
				db.exec(`PRAGMA user_version = ${step.id}`);
			}
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw err;
		}
	}
}
