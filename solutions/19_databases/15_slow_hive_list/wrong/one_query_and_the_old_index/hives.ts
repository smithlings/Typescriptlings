// Wrong: a JOIN in place of the loop, and the index is still sorted by day
// Caught by: no query reads a whole table
import type { DatabaseSync } from "node:sqlite";

export interface Visit {
	/** Such as "2026-05-08". */
	day: string;
	note: string;
}

export interface Hive {
	name: string;
	latest: Visit | undefined;
}

export function createTables(db: DatabaseSync): void {
	db.exec(`
		CREATE TABLE hives (id INTEGER PRIMARY KEY, apiary TEXT NOT NULL, name TEXT NOT NULL) STRICT;
		CREATE TABLE visits (
			id INTEGER PRIMARY KEY,
			hive_id INTEGER NOT NULL REFERENCES hives (id),
			day TEXT NOT NULL,
			note TEXT NOT NULL
		) STRICT;
		CREATE INDEX hives_by_apiary ON hives (apiary);
		CREATE INDEX visits_by_day ON visits (day);
	`);
}

/** All hives of an apiary, each with the latest visit. */
export function apiaryPage(db: DatabaseSync, apiary: string): Hive[] {
	const rows = db
		.prepare(`SELECT h.name, max(v.day) AS day, v.note FROM hives h LEFT JOIN visits v ON v.hive_id = h.id WHERE h.apiary = ? GROUP BY h.id ORDER BY h.name`)
		.all(apiary);
	return rows.map(({ name, day, note }) => ({
		name: String(name),
		latest: day === null ? undefined : { day: String(day), note: String(note) },
	}));
}
