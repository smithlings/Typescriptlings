// Sound: joins the hives with their numbered visits, and the database makes a small index for the result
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
		CREATE INDEX visits_by_hive ON visits (hive_id, day);
	`);
}

/** All hives of an apiary, each with the latest visit. */
export function apiaryPage(db: DatabaseSync, apiary: string): Hive[] {
	const rows = db
		.prepare(`
			WITH ranked AS (
				SELECT v.hive_id, v.day, v.note, row_number() OVER (PARTITION BY v.hive_id ORDER BY v.day DESC, v.id DESC) AS place
				FROM visits v WHERE v.hive_id IN (SELECT id FROM hives WHERE apiary = ?)
			) SELECT h.name, ranked.day, ranked.note FROM hives h LEFT JOIN ranked ON ranked.hive_id = h.id AND ranked.place = 1
			WHERE h.apiary = ? ORDER BY h.name`)
		.all(apiary, apiary);
	return rows.map(({ name, day, note }) => ({
		name: String(name),
		latest: day === null ? undefined : { day: String(day), note: String(note) },
	}));
}
