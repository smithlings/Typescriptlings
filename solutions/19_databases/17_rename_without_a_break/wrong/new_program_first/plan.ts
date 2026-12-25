// Wrong: the new program asks for a column that is not there yet
// Caught by: nobody notices the change, whatever is running
import type { Program, Step } from "./servers.ts";

const newProgram: Program = (db) => ({
	add: (name, number) => Number(db.prepare("INSERT INTO members (name, mobile) VALUES (?, ?)").run(name, number).lastInsertRowid),
	numberOf: (id) => (db.prepare("SELECT mobile FROM members WHERE id = ?").get(id)?.mobile ?? null) as string | null,
	change: (id, number) => void db.prepare("UPDATE members SET mobile = ? WHERE id = ?").run(number, id),
});

export const plan: Step[] = [
	{ rollOut: newProgram },
	{ sql: "ALTER TABLE members RENAME COLUMN fax TO mobile" },
];
