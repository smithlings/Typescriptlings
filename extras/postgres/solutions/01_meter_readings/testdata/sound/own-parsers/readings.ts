// Sound: tells pg once how to read the three types, and joins the list as a table
import { type Pool, types } from "pg";

// For the whole program: a day stays text, and bigint and numeric become numbers.
types.setTypeParser(types.builtins.DATE, (text) => text);
types.setTypeParser(types.builtins.INT8, Number);
types.setTypeParser(types.builtins.NUMERIC, Number);

export interface Reading {
	id: number;
	meter: string;
	/** Such as "2026-03-01". */
	readOn: string;
	kwh: number;
}

/** Stores what a meter said on a day, and returns the id of the reading. */
export async function addReading(pool: Pool, meter: string, readOn: string, kwh: number): Promise<number> {
	const { rows } = await pool.query<{ id: number }>("INSERT INTO readings (meter, read_on, kwh) VALUES ($1, $2, $3) RETURNING id", [
		meter,
		readOn,
		kwh,
	]);
	return rows[0]!.id;
}

/** The readings of these meters, the oldest first. */
export async function findReadings(pool: Pool, meters: string[]): Promise<Reading[]> {
	const { rows } = await pool.query<Reading>(
		`SELECT id, meter, read_on AS "readOn", kwh FROM readings
		WHERE meter IN (SELECT unnest($1::text[])) ORDER BY read_on, id`,
		[meters],
	);
	return rows;
}
