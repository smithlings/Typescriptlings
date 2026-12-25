// Wrong: writes $1, $2 and so on. An empty list is a syntax error, and a statement takes 65,535 at most
// Caught by: the list of meters can be empty or very long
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

/** A row as pg gives it. It turns bigint and numeric into text, because a number could lose digits. */
interface Row {
	id: string;
	meter: string;
	read_on: string;
	kwh: string;
}

/** The readings of these meters, the oldest first. */
export async function findReadings(pool: Pool, meters: string[]): Promise<Reading[]> {
	const marks = meters.map((_, i) => `$${i + 1}`).join(", ");
	const { rows } = await pool.query<Row>(
		`SELECT id, meter, read_on::text, kwh FROM readings WHERE meter IN (${marks}) ORDER BY readings.read_on, id`,
		meters,
	);
	return rows.map((r) => ({ id: Number(r.id), meter: r.meter, readOn: r.read_on, kwh: Number(r.kwh) }));
}
