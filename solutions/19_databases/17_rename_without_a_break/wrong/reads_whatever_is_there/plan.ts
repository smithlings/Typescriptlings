// Wrong: takes fax when mobile is empty, so a number that was cleared comes back
// Caught by: nobody notices the change, whatever is running
import type { Program, Step } from "./servers.ts";

const eitherOne: Program = (db) => ({
	add: (name, number) => Number(db.prepare("INSERT INTO members (name, mobile) VALUES (?, ?)").run(name, number).lastInsertRowid),
	numberOf: (id) =>
		(db.prepare("SELECT coalesce(mobile, fax) AS number FROM members WHERE id = ?").get(id)?.number ?? null) as string | null,
	change: (id, number) => void db.prepare("UPDATE members SET mobile = ? WHERE id = ?").run(number, id),
});

const newProgram: Program = (db) => ({
	add: (name, number) => Number(db.prepare("INSERT INTO members (name, mobile) VALUES (?, ?)").run(name, number).lastInsertRowid),
	numberOf: (id) => (db.prepare("SELECT mobile FROM members WHERE id = ?").get(id)?.mobile ?? null) as string | null,
	change: (id, number) => void db.prepare("UPDATE members SET mobile = ? WHERE id = ?").run(number, id),
});

export const plan: Step[] = [
	{ sql: "ALTER TABLE members ADD COLUMN mobile TEXT" },
	{ rollOut: eitherOne },
	{ repeat: "UPDATE members SET mobile = fax WHERE id IN (SELECT id FROM members WHERE mobile IS NULL AND fax IS NOT NULL LIMIT 100)" },
	{ rollOut: newProgram },
	{ sql: "ALTER TABLE members DROP COLUMN fax" },
];
