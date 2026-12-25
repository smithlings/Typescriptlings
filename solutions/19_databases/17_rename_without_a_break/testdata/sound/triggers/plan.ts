// Sound: the database itself keeps both columns the same, so there is only one roll-out. In return, a part of the program is hidden in the database for a while
import type { Program, Step } from "./servers.ts";

const newProgram: Program = (db) => ({
	add: (name, number) => Number(db.prepare("INSERT INTO members (name, mobile) VALUES (?, ?)").run(name, number).lastInsertRowid),
	numberOf: (id) => (db.prepare("SELECT mobile FROM members WHERE id = ?").get(id)?.mobile ?? null) as string | null,
	change: (id, number) => void db.prepare("UPDATE members SET mobile = ? WHERE id = ?").run(number, id),
});

const keepInStep = `
	ALTER TABLE members ADD COLUMN mobile TEXT;
	CREATE TRIGGER member_added AFTER INSERT ON members WHEN NEW.fax IS NOT NEW.mobile BEGIN
		UPDATE members SET fax = coalesce(NEW.fax, NEW.mobile), mobile = coalesce(NEW.fax, NEW.mobile) WHERE id = NEW.id;
	END;
	CREATE TRIGGER fax_changed AFTER UPDATE OF fax ON members WHEN NEW.fax IS NOT NEW.mobile BEGIN
		UPDATE members SET mobile = NEW.fax WHERE id = NEW.id;
	END;
	CREATE TRIGGER mobile_changed AFTER UPDATE OF mobile ON members WHEN NEW.mobile IS NOT NEW.fax BEGIN
		UPDATE members SET fax = NEW.mobile WHERE id = NEW.id;
	END;
`;

export const plan: Step[] = [
	{ sql: keepInStep },
	{ repeat: "UPDATE members SET mobile = fax WHERE id IN (SELECT id FROM members WHERE mobile IS NOT fax LIMIT 100)" },
	{ rollOut: newProgram },
	{ sql: "DROP TRIGGER member_added; DROP TRIGGER fax_changed; DROP TRIGGER mobile_changed; ALTER TABLE members DROP COLUMN fax" },
];
