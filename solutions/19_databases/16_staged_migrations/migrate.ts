// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// Forty sailing schools use a program, and each has a database of its own. A new release
// often needs a new column or another table. So a release brings a list of steps, called
// migrations, and at its start the program brings the database up to date:
//
//	{ id: 7, sql: "ALTER TABLE boats ADD COLUMN sails INTEGER" }
//
// One school installs every release, another one skips a year. So the program cannot know
// which steps a database has seen. The way it is now, it tries all of them at every start.
//
// Done when: `migrate` passes the tests of every stage. A `Step` has an `id`, and the ids
// decide the order, not the places in the list. Between two ids there can be a gap, and a
// new step always gets a higher id than all steps before it. Its `sql` can hold several
// statements, and never a BEGIN or a COMMIT. A text in it can contain a semicolon. What else
// you keep in the database is up to you: the schools' own tables are called boats, courses
// and pupils.
import type { DatabaseSync } from "node:sqlite";

export interface Step {
	id: number;
	sql: string;
}

/** Brings the database up to date. The program calls it at every start, before anything else. */
export function migrate(db: DatabaseSync, steps: readonly Step[]): void {
	db.exec("CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY) STRICT");
	const isDone = db.prepare("SELECT id FROM migrations WHERE id = ?");
	for (const step of steps.toSorted((a, b) => a.id - b.id)) {
		// The lock comes before the question, so the answer stays true until COMMIT.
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
}
