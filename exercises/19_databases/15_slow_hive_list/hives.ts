// I AM NOT DONE

// A table has its rows in the order of their id. To find rows by anything else, the
// database reads them all, unless there is an index: a sorted list of some columns, which
// says where each row is. It is sorted by the first column, and by the next one where
// the first is equal, like a phone book by surname and first name.
//
//	CREATE INDEX hives_by_apiary ON hives (apiary);
//
// The database says how it does the work of a query, one step in each row:
//
//	db.prepare("EXPLAIN QUERY PLAN SELECT name FROM hives WHERE apiary = ?").all();
//	// detail: SEARCH hives USING INDEX hives_by_apiary (apiary=?)   goes straight to them
//	// detail: SCAN hives                                            reads the whole table
//
// Look at the brackets after SEARCH too. (apiary>?) goes to one place in the index and reads
// everything after it, and that can be nearly the whole table.
//
// AUTOMATIC INDEX is a list that the database makes for this one query and throws away: it
// reads the whole table for it. USE TEMP B-TREE sorts the rows that were found.
//
// A club of beekeepers writes down every look into a hive. The page of an apiary, a place
// with some hives, took no time in the first year. Now there are 200,000 notes, and it takes
// longer every month, although no apiary has more than forty hives. A colleague added an
// index, and nothing changed. Another one wants a single query with a JOIN in place of the loop.
//
// Done when: `apiaryPage` gives each hive of an apiary, sorted by name, with its latest
// `Visit`, however old it is, or undefined for a hive that nobody has opened yet:
//  - Of two notes from the same day, the one with the higher id is the latest.
//  - No query reads a whole table. In its plan, each step that reads `hives` says `apiary=?`,
//    and each step that reads `visits` says `hive_id=?`. The id, `rowid=?`, is good for both.
//    A subquery needs a name that no table has in that query.
//  - You may change the queries and the indexes in `createTables`. The tables and their
//    columns stay.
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
	const hives = db.prepare("SELECT id, name FROM hives WHERE apiary = ? ORDER BY name").all(apiary);
	const latest = db.prepare("SELECT day, note FROM visits WHERE hive_id = ? ORDER BY day DESC, id DESC LIMIT 1");
	return hives.map(({ id, name }) => {
		const visit = latest.get(Number(id));
		return { name: String(name), latest: visit && { day: String(visit["day"]), note: String(visit["note"]) } };
	});
}
