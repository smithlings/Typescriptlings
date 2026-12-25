// A new release does not reach all servers at once. They get it one after the other, so for some
// minutes, or for days if somebody stops halfway, the old and the new program work with the same
// table. A change of the table meets both of them. Adding a column hurts nobody who does not
// name it:
//
//	ALTER TABLE members ADD COLUMN birthday TEXT
//	ALTER TABLE members DROP COLUMN birthday    -- and this one only when nobody uses it any more
//
// A climbing hall has 253 members, and their mobile numbers are in the column `fax`. It should be
// called `mobile`. The hall is open day and night, so the program cannot be stopped for it. The plan
// below was tried once, and for ten minutes every server that still had the old program answered
// "no such column: fax".
//
// Done when: `plan` brings the table and the servers there without a break. It is a list of `Step`s,
// and servers.ts has the three kinds. Each `Program` gives a server its `Members`, and
// `currentProgram` is the first. The table is `members (id INTEGER PRIMARY KEY, name TEXT NOT NULL, fax TEXT)`.
//  - At the end the table has a column `mobile` and no `fax`, and no number is lost.
//  - After each step, in the middle of a roll-out and between two runs of a `repeat`, each program
//    that is at work can add, change, clear (null) and read, and all read the same.
//    So one can stop anywhere, also for days, and take a half-done roll-out back.
//  - No step holds the others up: a `repeat` changes at most 100 rows in one run, and `sql`
//    changes no more than that in all. After at most 50 runs a `repeat` finds nothing to change.
import type { Program, Step } from "./servers.ts";

const writesBoth = (read: "fax" | "mobile"): Program => {
	return (db) => ({
		add: (name, number) =>
			Number(db.prepare("INSERT INTO members (name, fax, mobile) VALUES (?, ?, ?)").run(name, number, number).lastInsertRowid),
		numberOf: (id) => (db.prepare(`SELECT ${read} AS number FROM members WHERE id = ?`).get(id)?.number ?? null) as string | null,
		change: (id, number) => void db.prepare("UPDATE members SET fax = ?, mobile = ? WHERE id = ?").run(number, number, id),
	});
};

const newProgram: Program = (db) => ({
	add: (name, number) => Number(db.prepare("INSERT INTO members (name, mobile) VALUES (?, ?)").run(name, number).lastInsertRowid),
	numberOf: (id) => (db.prepare("SELECT mobile FROM members WHERE id = ?").get(id)?.mobile ?? null) as string | null,
	change: (id, number) => void db.prepare("UPDATE members SET mobile = ? WHERE id = ?").run(number, id),
});

export const plan: Step[] = [
	{ sql: "ALTER TABLE members ADD COLUMN mobile TEXT" },
	{ rollOut: writesBoth("fax") },
	// From here on every new number is in both columns, so only the old rows are left to copy.
	{ repeat: "UPDATE members SET mobile = fax WHERE id IN (SELECT id FROM members WHERE mobile IS NOT fax LIMIT 100)" },
	{ rollOut: writesBoth("mobile") },
	// Nobody reads fax any more. The next program does not write it either, and then it can go.
	{ rollOut: newProgram },
	// SQLite writes the whole table again here. With millions of rows, choose a quiet hour.
	{ sql: "ALTER TABLE members DROP COLUMN fax" },
];
