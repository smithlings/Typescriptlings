// Sound: borrows one client and asks it for its last number, and builds the day from a local Date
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
	const client = await pool.connect();
	try {
		await client.query("INSERT INTO readings (meter, read_on, kwh) VALUES ($1, $2, $3)", [meter, readOn, kwh]);
		const { rows } = await client.query<{ id: string }>("SELECT lastval() AS id");
		return Number(rows[0]!.id);
	} finally {
		client.release();
	}
}

/** A row as pg gives it. It turns bigint and numeric into text, because a number could lose digits. */
interface Row {
	id: string;
	meter: string;
	read_on: Date;
	kwh: string;
}

const two = (n: number): string => String(n).padStart(2, "0");
const dayOf = (d: Date): string => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

/** The readings of these meters, the oldest first. */
export async function findReadings(pool: Pool, meters: string[]): Promise<Reading[]> {
	const { rows } = await pool.query<Row>(
		"SELECT id, meter, read_on, kwh FROM readings WHERE meter = ANY($1) ORDER BY readings.read_on, id",
		[meters],
	);
	return rows.map((r) => ({ id: Number(r.id), meter: r.meter, readOn: dayOf(r.read_on), kwh: Number(r.kwh) }));
}
