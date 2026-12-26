// Wrong: asks for the highest id after the insert, and somebody else may have added one
// Caught by: the id is that of the own reading, also when somebody else adds one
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
	await pool.query("INSERT INTO readings (meter, read_on, kwh) VALUES ($1, $2, $3)", [meter, readOn, kwh]);
	const { rows } = await pool.query<{ id: string }>("SELECT max(id) AS id FROM readings");
	return Number(rows[0]!.id);
}

/** A row as pg gives it. It turns bigint and numeric into text, because a number could lose digits. */
interface Row {
	id: string;
	meter: string;
	read_on: string;
	kwh: string;
}

/** The readings of these meters, the oldest first. */
export async function findReadings(pool: Pool, meters: string[]): Promise<Reading[]> {
	// The list is one value, so the SQL is the same for every length. A date would arrive as a
	// Date at midnight of this computer, so the day is asked for as text.
	const { rows } = await pool.query<Row>(
		"SELECT id, meter, read_on::text, kwh FROM readings WHERE meter = ANY($1) ORDER BY readings.read_on, id",
		[meters],
	);
	return rows.map((r) => ({ id: Number(r.id), meter: r.meter, readOn: r.read_on, kwh: Number(r.kwh) }));
}
