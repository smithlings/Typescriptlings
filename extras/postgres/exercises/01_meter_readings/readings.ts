// I AM NOT DONE

// A village makes its own power with a few solar roofs and a water wheel, and sells it to
// its houses. Once a month people walk from house to house and type in what the meters say.
// The list lived in SQLite. Now two people type at the same time, so it moves to a Postgres
// server. A colleague has changed the driver to pg. It has no lastInsertRowid, so the code
// asks for the highest id. The rest is still the code for SQLite.
//
// The table, as the tests create it:
//
//	CREATE TABLE readings (
//		id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
//		meter   text          NOT NULL,
//		read_on date          NOT NULL,
//		kwh     numeric(12,3) NOT NULL
//	);
//
// The README of the pack (extras/postgres/README.md) shows how to use pg, and has a table of
// what is different from SQLite.
//
// Ask yourself: pool.query<Reading>(...) compiles. Who has checked that the rows are Readings?
//
// Done when:
//  - `addReading` stores a reading and returns its id, a number, also when somebody else adds
//    one at the same moment.
//  - `findReadings` returns the readings of the meters in the list, by day and then by id. A
//    meter that nobody knows is left out. The list can be empty, and it can have 70,000 names.
//  - Each `Reading` is what its type says: `id` and `kwh` are numbers, and `readOn` is the day
//    as it was typed in, such as "2026-03-01", on a computer in any time zone.
//  - An error of the database reaches the caller.
import type { Pool } from "pg";

export interface Reading {
	id: number;
	meter: string;
	/** Such as "2026-03-01". */
	readOn: string;
	kwh: number;
}

/** Stores what a meter said on a day, and returns the id of the reading. */
export async function addReading(pool: Pool, meter: string, readOn: string, kwh: number): Promise<number> {
	await pool.query("INSERT INTO readings (meter, read_on, kwh) VALUES (?, ?, ?)", [meter, readOn, kwh]);
	const { rows } = await pool.query<{ id: number }>("SELECT max(id) AS id FROM readings");
	return rows[0]!.id;
}

/** The readings of these meters, the oldest first. */
export async function findReadings(pool: Pool, meters: string[]): Promise<Reading[]> {
	const marks = meters.map(() => "?").join(", ");
	const { rows } = await pool.query<Reading>(
		`SELECT id, meter, read_on AS "readOn", kwh FROM readings WHERE meter IN (${marks}) ORDER BY read_on, id`,
		meters,
	);
	return rows;
}
