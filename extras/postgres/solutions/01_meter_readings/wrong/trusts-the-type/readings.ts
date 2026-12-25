// Wrong: hands on the rows as pg gives them, with texts for the numbers and a Date for the day
// Caught by: the readings come back as they were typed in, by day and then by id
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
	const { rows } = await pool.query<{ id: string }>("INSERT INTO readings (meter, read_on, kwh) VALUES ($1, $2, $3) RETURNING id", [
		meter,
		readOn,
		kwh,
	]);
	return Number(rows[0]!.id);
}

/** The readings of these meters, the oldest first. */
export async function findReadings(pool: Pool, meters: string[]): Promise<Reading[]> {
	const { rows } = await pool.query<Reading>(
		'SELECT id, meter, read_on AS "readOn", kwh FROM readings WHERE meter = ANY($1) ORDER BY read_on, id',
		[meters],
	);
	return rows;
}
