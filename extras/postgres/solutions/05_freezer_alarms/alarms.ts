// A company watches the freezers of supermarkets. When one gets too warm, an alarm goes into
// the table alarms, and somebody drives there and handles it. Two pages are slow. One shows
// all alarms of a freezer. The other shows the 20 alarms that have been open for longest:
//
//	CREATE TABLE alarms (
//		id      bigint PRIMARY KEY,
//		freezer bigint NOT NULL,
//		message text   NOT NULL,
//		raised  timestamptz NOT NULL,
//		handled timestamptz            -- NULL while the alarm is open
//	);
//	CREATE INDEX alarms_freezer ON alarms (freezer);
//	CREATE INDEX alarms_raised ON alarms (raised);
//
// "But both have an index", says the colleague who wrote them. plans.txt has what Postgres
// says about it: EXPLAIN ANALYZE runs a query and shows each step, with the rows that it
// returned and the rows that it threw away. The README of the pack explains how to read that,
// in the section "Reading a plan" (extras/postgres/README.md). When a test fails, it shows the
// plan of your query.
//
// Ask yourself: How many rows did Postgres read, and how many did you want?
//
// Done when: both pages show the same alarms as before, and for each of them Postgres reads at
// most 200 rows more than the page has, and at most 200 pages of 8 kB. The table in the tests
// has 200,000 rows on about 2,500 pages.
//  - `ofFreezer` returns every `Alarm` of a freezer, the last one first. The freezer comes from
//    the address of the page, as a text such as "1205".
//  - `longestOpen` returns the 20 open alarms that were raised first, by raised and then by id,
//    or all of them when there are fewer. It is quick with many open alarms and with none.
//  - `indexes` holds the SQL for new indexes, if you need any. The tests run it once, before the
//    pages.
import type { Pool } from "pg";

/** One or more CREATE INDEX statements, with a semicolon after each. Every index makes each new alarm a little slower. */
export const indexes = "CREATE INDEX alarms_open ON alarms (raised, id) WHERE handled IS NULL;";

export interface Alarm {
	/** A text, as pg gives back a bigint. */
	id: string;
	message: string;
	raised: Date;
}

/** Every alarm of a freezer, the last one first. */
export async function ofFreezer(pool: Pool, freezer: string): Promise<Alarm[]> {
	const { rows } = await pool.query<Alarm>("SELECT id, message, raised FROM alarms WHERE freezer = $1 ORDER BY raised DESC, id DESC", [
		freezer,
	]);
	return rows;
}

/** The 20 alarms that have been open for longest. */
export async function longestOpen(pool: Pool): Promise<Alarm[]> {
	const { rows } = await pool.query<Alarm>("SELECT id, message, raised FROM alarms WHERE handled IS NULL ORDER BY raised, id LIMIT 20");
	return rows;
}
