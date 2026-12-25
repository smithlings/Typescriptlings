// Sound: one program for the whole time asks the database which columns there are. One roll-out less, and one question more for each call
import type { Program, Step } from "./servers.ts";

const adapts: Program = (db) => {
	const columns = (): string[] =>
		db
			.prepare("SELECT name FROM pragma_table_info('members') WHERE name IN ('fax', 'mobile') ORDER BY name")
			.all()
			.map((row) => String(row.name));
	return {
		add(name, number) {
			const there = columns();
			const sql = `INSERT INTO members (name, ${there.join(", ")}) VALUES (?${", ?".repeat(there.length)})`;
			return Number(db.prepare(sql).run(name, ...there.map(() => number)).lastInsertRowid);
		},
		numberOf: (id) => (db.prepare(`SELECT ${columns()[0]} AS number FROM members WHERE id = ?`).get(id)?.number ?? null) as string | null,
		change(id, number) {
			const there = columns();
			const sql = `UPDATE members SET ${there.map((column) => `${column} = ?`).join(", ")} WHERE id = ?`;
			db.prepare(sql).run(...there.map(() => number), id);
		},
	};
};

const newProgram: Program = (db) => ({
	add: (name, number) => Number(db.prepare("INSERT INTO members (name, mobile) VALUES (?, ?)").run(name, number).lastInsertRowid),
	numberOf: (id) => (db.prepare("SELECT mobile FROM members WHERE id = ?").get(id)?.mobile ?? null) as string | null,
	change: (id, number) => void db.prepare("UPDATE members SET mobile = ? WHERE id = ?").run(number, id),
});

export const plan: Step[] = [
	{ rollOut: adapts },
	{ sql: "ALTER TABLE members ADD COLUMN mobile TEXT" },
	{ repeat: "UPDATE members SET mobile = fax WHERE id IN (SELECT id FROM members WHERE mobile IS NOT fax LIMIT 100)" },
	{ sql: "ALTER TABLE members DROP COLUMN fax" },
	{ rollOut: newProgram },
];
