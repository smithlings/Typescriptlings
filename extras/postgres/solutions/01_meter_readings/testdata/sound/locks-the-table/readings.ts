// Sound: locks the table, so that nobody can add a reading before it asks for the highest id
import type { Pool } from "pg";

export interface Reading {
	id: number;
	meter: string;
	/** Such as "2026-03-01". */
	readOn: string;
	kwh: number;
}

export async function addReading(pool: Pool, meter: string, readOn: string, kwh: number): Promise<number> {
	const client = await pool.connect();
	try {
		await client.query("BEGIN");
		await client.query("LOCK TABLE readings");
		await client.query("INSERT INTO readings (meter, read_on, kwh) VALUES ($1, $2, $3)", [meter, readOn, kwh]);
		const { rows } = await client.query<{ id: string }>("SELECT max(id) AS id FROM readings");
		await client.query("COMMIT");
		return Number(rows[0]!.id);
	} catch (err) {
		await client.query("ROLLBACK").catch(() => {});
		throw err;
	} finally {
		client.release();
	}
}

export async function findReadings(pool: Pool, meters: string[]): Promise<Reading[]> {
	const { rows } = await pool.query<{ id: string; meter: string; readOn: string; kwh: string }>(
		`SELECT id, meter, read_on::text AS "readOn", kwh FROM readings WHERE meter = ANY($1) ORDER BY read_on, id`,
		[meters],
	);
	return rows.map((row) => ({ ...row, id: Number(row.id), kwh: Number(row.kwh) }));
}
