// Sound: keeps the cast and gives it an index of its own. The other one leaves the id to the query
import type { Pool } from "pg";

/** One or more CREATE INDEX statements, with a semicolon after each. Every index makes each new alarm a little slower. */
export const indexes = `
	CREATE INDEX alarms_freezer_text ON alarms ((freezer::text));
	CREATE INDEX alarms_open ON alarms (raised) WHERE handled IS NULL;`;

export interface Alarm {
	/** A text, as pg gives back a bigint. */
	id: string;
	message: string;
	raised: Date;
}

/** Every alarm of a freezer, the last one first. */
export async function ofFreezer(pool: Pool, freezer: string): Promise<Alarm[]> {
	const { rows } = await pool.query<Alarm>(
		"SELECT id, message, raised FROM alarms WHERE freezer::text = $1 ORDER BY raised DESC, id DESC",
		[freezer],
	);
	return rows;
}

/** The 20 alarms that have been open for longest. */
export async function longestOpen(pool: Pool): Promise<Alarm[]> {
	const { rows } = await pool.query<Alarm>("SELECT id, message, raised FROM alarms WHERE handled IS NULL ORDER BY raised, id LIMIT 20");
	return rows;
}
