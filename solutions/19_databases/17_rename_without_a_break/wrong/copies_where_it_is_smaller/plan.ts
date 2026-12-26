// Wrong: copies only where mobile is smaller than fax. Where the old program wrote a lower number, the old one stays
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
	// From here on every new number is in both columns, so only the old rows are left to copy.
	{ repeat: "UPDATE members SET mobile = fax WHERE id IN (SELECT id FROM members WHERE mobile < fax OR (mobile IS NULL) <> (fax IS NULL) LIMIT 100)" },
	{ rollOut: writesBoth("mobile") },
	// Nobody reads fax any more. The next program does not write it either, and then it can go.
	{ rollOut: newProgram },
	// SQLite writes the whole table again here. With millions of rows, choose a quiet hour.
	{ sql: "ALTER TABLE members DROP COLUMN fax" },
];
