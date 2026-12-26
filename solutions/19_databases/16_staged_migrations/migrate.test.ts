import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { migrate, type Step } from "./migrate.ts";

// Stage 1: each step runs once and in the order of the ids. The next start opens the
// database again and has only the file to go by.

const FIRST_RELEASE: Step[] = [
	{ id: 1, sql: "CREATE TABLE boats (name TEXT NOT NULL)" },
	{ id: 2, sql: "INSERT INTO boats VALUES ('Tern'), ('Plover')" },
];

/** A school's computer. Each start of the program opens the file, migrates and closes it. */
function school(t: TestContext) {
	const folder = mkdtempSync(join(tmpdir(), "sailing-"));
	t.after(() => rmSync(folder, { recursive: true, force: true }));
	const inFile = <T>(work: (db: DatabaseSync) => T): T => {
		const db = new DatabaseSync(join(folder, "school.db"));
		try {
			return work(db);
		} finally {
			db.close();
		}
	};
	return {
		start: (steps: Step[]): void => inFile((db) => migrate(db, steps)),
		read: (sql: string): unknown[] =>
			inFile((db) =>
				db
					.prepare(sql)
					.all()
					.map((row) => Object.values(row).join(" ")),
			),
	};
}

test("stage 1: a step does not run again at the next start", (t) => {
	const { start, read } = school(t);
	start(FIRST_RELEASE);
	assert.deepEqual(read("SELECT name FROM boats"), ["Tern", "Plover"], "after the first start");
	for (const n of ["second", "third"]) {
		assert.doesNotThrow(() => start(FIRST_RELEASE), `the ${n} start, with the same steps`);
		assert.deepEqual(read("SELECT name FROM boats"), ["Tern", "Plover"], `after the ${n} start`);
	}
});

test("stage 1: a new release brings new steps, and only those run", (t) => {
	const { start, read } = school(t);
	start(FIRST_RELEASE);
	const second = [...FIRST_RELEASE, { id: 5, sql: "ALTER TABLE boats ADD COLUMN sails INTEGER; UPDATE boats SET sails = 2" }];
	start(second);
	assert.deepEqual(read("SELECT name, sails FROM boats"), ["Tern 2", "Plover 2"], "step 5 is new in the second release");
	start([...second, { id: 6, sql: "INSERT INTO boats VALUES ('Gannet; grey', 3)" }]);
	assert.deepEqual(read("SELECT name, sails FROM boats"), ["Tern 2", "Plover 2", "Gannet; grey 3"], "step 6 is new in the third release");
});

test("stage 1: a school that skipped releases gets all steps it has missed", (t) => {
	const { start, read } = school(t);
	start([]);
	start([...FIRST_RELEASE, { id: 3, sql: "DELETE FROM boats WHERE name = 'Tern'" }, { id: 4, sql: "INSERT INTO boats VALUES ('Gannet')" }]);
	assert.deepEqual(read("SELECT name FROM boats"), ["Plover", "Gannet"]);
});

test("stage 1: the ids decide the order, whatever the order of the list", (t) => {
	const { start, read } = school(t);
	start([
		{ id: 10, sql: "UPDATE boats SET name = name || ' ten'" },
		{ id: 9, sql: "UPDATE boats SET name = name || ' nine'" },
		{ id: 1, sql: "CREATE TABLE boats (name TEXT NOT NULL)" },
		{ id: 2, sql: "INSERT INTO boats VALUES ('Tern two')" },
		{ id: 100, sql: "UPDATE boats SET name = name || ' hundred'" },
	]);
	assert.deepEqual(read("SELECT name FROM boats"), ["Tern two nine ten hundred"], "each step wrote its number behind the name");
});
