// Wrong: copies only where mobile is empty. While both programs ran, the old one changed fax alone, and that mobile is full and old
// Caught by: nobody notices the change, whatever is running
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
	{ repeat: "UPDATE members SET mobile = fax WHERE id IN (SELECT id FROM members WHERE mobile IS NULL AND fax IS NOT NULL LIMIT 100)" },
	{ rollOut: writesBoth("mobile") },
	{ rollOut: newProgram },
	{ sql: "ALTER TABLE members DROP COLUMN fax" },
];
