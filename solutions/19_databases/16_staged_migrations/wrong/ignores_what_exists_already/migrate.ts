// Wrong: takes "already exists" for a sign that a step is done, and runs every INSERT again
// Caught by: stage 1: a step does not run again at the next start
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	for (const step of steps.toSorted((a, b) => a.id - b.id)) {
		try {
			db.exec(step.sql);
		} catch (err) {
			if (!String(err).includes("already exists")) throw err;
		}
	}
}
