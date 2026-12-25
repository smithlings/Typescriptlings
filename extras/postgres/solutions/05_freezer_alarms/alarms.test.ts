import assert from "node:assert/strict";
import { test } from "node:test";
import type { Pool } from "pg";
import { type Database, database, inUse } from "../../_kit/postgres.ts";
import { type Alarm, indexes, longestOpen, ofFreezer } from "./alarms.ts";

/**
 * Two years with 200,000 alarms, two at a time, the first ones first. About 3,000 freezers share them, and
 * two freezers have very high numbers. Freezer 4000 broke down and raised 300 alarms in a row. All alarms but the last 40 have been handled.
 */
const ALARMS = `
	CREATE TABLE alarms (
		id      bigint PRIMARY KEY,
		freezer bigint NOT NULL,
		message text   NOT NULL,
		raised  timestamptz NOT NULL,
		handled timestamptz
	);
	INSERT INTO alarms
	SELECT n, CASE WHEN n % 50000 = 7 THEN 9007199254740992 WHEN n % 50000 = 8 THEN 9007199254740993
		WHEN n BETWEEN 100101 AND 100400 THEN 4000 ELSE 1000 + n % 2999 END,
		'too warm: -' || n % 17 || ' degrees ' || repeat('x', 20), moment,
		CASE WHEN n <= 200000 - 40 THEN moment + interval '3 hours' END
	FROM (SELECT n, timestamptz '2024-01-01 00:00:00Z' + n / 2 * interval '10 minutes' AS moment FROM generate_series(1, 200000) n) all_alarms;
	CREATE INDEX alarms_freezer ON alarms (freezer);
	CREATE INDEX alarms_raised ON alarms (raised);`;

const EXTRA_ROWS = 200; // a page may read this many rows more than it shows
const PAGES = 200; // and this many pages of 8 kB

interface Sent {
	sql: string;
	values: unknown[];
}

/** One step of EXPLAIN (FORMAT JSON). Those that it got its rows from are in Plans. */
interface Step {
	"Relation Name"?: string;
	"Actual Rows": number;
	"Actual Loops": number;
	"Rows Removed by Filter"?: number;
	"Rows Removed by Index Recheck"?: number;
	"Shared Hit Blocks": number;
	"Shared Read Blocks": number;
	Plans?: Step[];
}

function rowsRead(step: Step): number {
	const removed = (step["Rows Removed by Filter"] ?? 0) + (step["Rows Removed by Index Recheck"] ?? 0);
	const own = step["Relation Name"] === undefined ? 0 : (step["Actual Rows"] + removed) * step["Actual Loops"];
	return (step.Plans ?? []).reduce((sum, s) => sum + rowsRead(s), own);
}

/** What Postgres reads for a page, and the plans as a person reads them. */
async function costOf(db: Database, sent: Sent[]): Promise<{ rows: number; pages: number; plans: string }> {
	const cost = { rows: 0, pages: 0, plans: "" };
	for (const { sql, values } of sent) {
		if (/^\s*(begin|commit|rollback|set)\b/i.test(sql)) continue;
		const [result] = await db.query<{ "QUERY PLAN": { Plan: Step }[] }>(`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${sql}`, values);
		const plan = result!["QUERY PLAN"][0]!.Plan;
		cost.rows += rowsRead(plan);
		cost.pages += plan["Shared Hit Blocks"] + plan["Shared Read Blocks"];
		const text = await db.query<{ "QUERY PLAN": string }>(`EXPLAIN (ANALYZE, BUFFERS OFF) ${sql}`, values);
		cost.plans += `\n${text.map((r) => r["QUERY PLAN"]).join("\n")}\n`;
	}
	return cost;
}

// Both tests use one table, because it takes a while to fill.
let filled: Promise<Database> | undefined;

async function fill(): Promise<Database> {
	const db = await database(undefined, ALARMS);
	if (indexes.trim() !== "") await db.query(indexes);
	await db.query("VACUUM ANALYZE alarms"); // Postgres does this by itself, but later
	await db.query("SET max_parallel_workers_per_gather = 0"); // one process for each query makes a plan easier to read
	return db;
}

/** Shows a page. It has to be right and must not read too much. want is what belongs on it, as the rest of a SELECT. */
async function check(name: string, show: (pool: Pool) => Promise<Alarm[]>, want: string): Promise<void> {
	filled ??= fill();
	const db = await filled;
	const sent: Sent[] = [];
	const pool = db.pool({ before: (sql, values) => void sent.push({ sql, values }) });
	const shown = (await show(pool)).map(({ id, message, raised }) => ({ id, message, raised }));
	assert.deepEqual(shown, await db.query(`SELECT id, message, raised FROM alarms WHERE ${want}`), name);
	const cost = await costOf(db, sent);
	const [rows, most] = [Math.round(cost.rows), shown.length + EXTRA_ROWS];
	assert.ok(
		rows <= most && cost.pages <= PAGES,
		`${name}: to show ${shown.length} alarms, Postgres read ${rows} rows and ${cost.pages} pages, want at most ${most} rows and ${PAGES} pages. Its plan:\n${cost.plans}`,
	);
	assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
}

test("the page of a freezer reads little more than it shows", async () => {
	const freezers = [
		["1205", "a freezer like most others"],
		["4000", "which broke down"],
		["5", "which does not exist"],
		["9007199254740993", "a very high number"],
	] as const;
	for (const [freezer, what] of freezers) {
		await check(
			`ofFreezer("${freezer}"), ${what}`,
			(pool) => ofFreezer(pool, freezer),
			`freezer = ${freezer} ORDER BY raised DESC, id DESC`,
		);
	}
});

test("the page of open alarms reads little more than it shows", async () => {
	const show = (open: string): Promise<void> =>
		check(`longestOpen, with ${open} open alarms`, longestOpen, "handled IS NULL ORDER BY raised, id LIMIT 20");
	await show("40");
	const db = await filled!;
	await db.query("UPDATE alarms SET handled = now() WHERE handled IS NULL");
	await db.query("ANALYZE alarms");
	await show("no");
	await db.query("UPDATE alarms SET handled = NULL WHERE id > 195000");
	await db.query("ANALYZE alarms");
	await show("5,000");
});
