// Wrong: of two notes from one day, the query takes the one with the lower id
// Caught by: the second note of a day is the latest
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
	const hives = db.prepare("SELECT id, name FROM hives WHERE apiary = ? ORDER BY name").all(apiary);
	const latest = db.prepare("SELECT day, note FROM visits WHERE hive_id = ? ORDER BY day DESC, id LIMIT 1");
	return hives.map(({ id, name }) => {
		const visit = latest.get(Number(id));
		return { name: String(name), latest: visit && { day: String(visit["day"]), note: String(visit["note"]) } };
	});
}
