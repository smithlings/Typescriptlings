import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import type { Client, Pool } from "pg";
import { type Database, database, inUse, until, waitsForLock, within } from "../../_kit/postgres.ts";
import { migrate } from "./migrate.ts";

// To check 40 million rows takes minutes. Here clean_plate makes it slow: when migrate checks the
// rows, it sleeps as long as the test holds the lock 1. For everybody else it is quick.
const CAR_PARK = `
	CREATE TABLE stays (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, plate text NOT NULL, cents int NOT NULL);
	CREATE FUNCTION clean_plate(plate text) RETURNS text LANGUAGE plpgsql IMMUTABLE AS $$
	BEGIN
		WHILE current_setting('application_name') = 'migrate' AND NOT pg_try_advisory_xact_lock_shared(1) LOOP
			PERFORM pg_sleep(0.01);
		END LOOP;
		RETURN upper(regexp_replace(plate, '[^[:alnum:]]', '', 'g'));
	END $$;
	INSERT INTO stays (plate, cents) VALUES ('AB12CD', 400), ('XY99ZZ', 250);`;

const CHECKS_ROWS = `EXISTS (SELECT 1 FROM pg_stat_activity
	WHERE datname = current_database() AND application_name = 'migrate' AND wait_event = 'PgSleep')`;

const NOTHING_RUNS = `NOT EXISTS (SELECT 1 FROM pg_stat_activity
	WHERE datname = current_database() AND application_name = 'migrate' AND state <> 'idle')`;

/** The settings that the connections have before migrate gets them. */
const SETTINGS = { lock_timeout: 7000, statement_timeout: 90_000 };
const SHOWN = { lock: "7s", statement: "90s" };

/** How long a barrier waits here. migrate may hold one up for about a second. The rest is for a slow computer. */
const PATIENCE = 5000;

interface CarPark {
	db: Database;
	pool: Pool;
	/** A connection of the test, for the lock 1 or for a report. */
	other: Client;
	/** How many statements of migrate were about the table stays. */
	tries(): number;
}

async function open(t: TestContext, schema = CAR_PARK): Promise<CarPark> {
	const db = await database(t, schema);
	let tries = 0;
	const before = (sql: string): void => void (/stays/i.test(sql) && tries++);
	return { db, pool: db.pool({ application_name: "migrate", before, ...SETTINGS }), other: await db.client(), tries: () => tries };
}

/** Starts migrate, and says when it is over. */
function start({ pool }: CarPark, signal = new AbortController().signal): { ready: Promise<void>; isOver(): boolean } {
	let over = false;
	const ready = migrate(pool, signal).finally(() => {
		over = true;
	});
	ready.catch(() => {}); // the test awaits it later
	return { ready, isOver: () => over };
}

/** What a barrier does all day. The same connection does it, so a barrier that waits holds up the next one. */
async function barrier({ db }: CarPark, when: string, onlyRead = false): Promise<void> {
	const steps = {
		"look for a car": "SELECT cents FROM stays WHERE plate = 'AB12CD'",
		"let a car in": "INSERT INTO stays (plate, cents) VALUES ('NEW1', 0)",
		"write down a price": "UPDATE stays SET cents = cents + 1 WHERE id = 2",
	};
	for (const [what, sql] of Object.entries(steps).slice(0, onlyRead ? 1 : 3)) {
		await within(PATIENCE, db.query(sql), `${when}, a barrier wanted to ${what} and still waited after ${PATIENCE / 1000} seconds`);
	}
}

/** Checks what migrate has to leave behind. */
async function finished({ db, pool }: CarPark): Promise<void> {
	const [row] = await db.query<{ convalidated: boolean }>(
		"SELECT convalidated FROM pg_constraint WHERE conrelid = 'stays'::regclass AND conname = 'plate_is_clean' AND contype = 'c'",
	);
	assert.ok(row, "migrate was ready, and stays has no constraint plate_is_clean");
	assert.ok(row.convalidated, "migrate was ready, and plate_is_clean is not valid: nobody has checked the old rows");
	await db.query("INSERT INTO stays (plate, cents) VALUES ('EF34GH', 0)");
	await assert.rejects(db.query("INSERT INTO stays (plate, cents) VALUES ('ef 34 gh', 0)"), { constraint: "plate_is_clean" });
	assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
	for (const client of await Promise.all(Array.from({ length: pool.idleCount }, () => pool.connect()))) {
		const { rows } = await client.query(
			"SELECT current_setting('lock_timeout') AS lock, current_setting('statement_timeout') AS statement",
		);
		client.release();
		assert.deepEqual(rows, [SHOWN], "lock_timeout and statement_timeout of a connection that came back to the pool");
	}
}

test("the constraint is there, and a second run changes nothing", async (t) => {
	const park = await open(t);
	const made: unknown[] = [];
	for (const run of ["first", "second"]) {
		await within(20_000, start(park).ready, `the ${run} run was not ready after 20 seconds`);
		await finished(park);
		made.push(await park.db.query("SELECT oid FROM pg_constraint WHERE conrelid = 'stays'::regclass AND conname = 'plate_is_clean'"));
	}
	assert.deepEqual(made[1], made[0], "everything was there, and the second run made the constraint anew, so all rows were checked again");
});

test("cars come and go while the old rows are checked", async (t) => {
	const park = await open(t);
	await park.other.query("SELECT pg_advisory_lock(1)");
	const { ready, isOver } = start(park);
	await until(park.db, CHECKS_ROWS, "migrate has not begun to check the old rows after 20 seconds", isOver);
	if (!isOver()) await barrier(park, "while the old rows were checked");
	await park.other.query("SELECT pg_advisory_unlock(1)");
	await within(20_000, ready, "the check could go on, and migrate was not ready 20 seconds later");
	await finished(park);
});

/**
 * How long migrate stands in the queue, in ms, by the clock of the server. It looks until migrate has
 * left the queue, so on a slow computer it may see less than there was.
 */
async function waited({ other }: CarPark): Promise<number> {
	for (let longest = 0; ; await pause(10)) {
		const { rows } = await other.query<{ ms: number | null }>(`SELECT (extract(epoch FROM clock_timestamp() - waitstart) * 1000)::int AS ms
			FROM pg_locks WHERE NOT granted AND relation = 'stays'::regclass AND mode = 'AccessExclusiveLock'`);
		const ms = rows[0]?.ms ?? 0;
		if (ms < longest || rows[0] === undefined) return longest;
		longest = ms;
	}
}

test("cars come and go while a report reads the table", async (t) => {
	const park = await open(t);
	await park.other.query("BEGIN");
	await park.other.query("SELECT sum(cents) FROM stays");
	const { ready, isOver } = start(park);
	const waits: number[] = [];
	for (let seen = 0; seen < 3; seen++) {
		const tried = (): boolean => park.tries() > seen + 1;
		await until(
			park.db,
			waitsForLock("migrate"),
			"a report was reading, and migrate did not try to change the table",
			() => isOver() || tried(),
		);
		if (isOver()) await ready;
		assert.ok(!isOver(), "a report was still reading, and migrate said that it was ready");
		const [ms] = await Promise.all([waited(park), barrier(park, "while a report was reading and migrate wanted to begin", true)]);
		if (ms > 0) waits.push(ms);
	}
	// The shortest one counts, because a busy computer can make a single wait longer.
	const shortest = waits.length === 0 ? 0 : Math.min(...waits);
	assert.ok(
		shortest < 2500,
		`each time, migrate stood in the queue for ${shortest} ms or more, and every barrier behind it. It may be about a second`,
	);
	await park.other.query("COMMIT");
	await within(20_000, ready, "the report was over, and migrate was not ready 20 seconds later");
	await finished(park);
});

test("migrate can be stopped while the old rows are checked, and run again", async (t) => {
	const park = await open(t);
	await park.other.query("SELECT pg_advisory_lock(1)");
	await stopAt(park, CHECKS_ROWS, "while the old rows were checked");
	await barrier(park, "after migrate was stopped");
	await park.other.query("SELECT pg_advisory_unlock(1)");
	await within(20_000, start(park).ready, "migrate ran again and was not ready after 20 seconds");
	await finished(park);
});

test("migrate can be stopped while a report reads the table", async (t) => {
	const park = await open(t);
	await park.other.query("BEGIN");
	await park.other.query("SELECT sum(cents) FROM stays");
	await stopAt(park, waitsForLock("migrate"), "while a report was reading");
	await barrier(park, "after migrate was stopped", true);
});

/** Aborts the signal at a moment of migrate. */
async function stopAt(park: CarPark, moment: string, when: string): Promise<void> {
	const stop = new AbortController();
	const why = new Error("the release was called off");
	const { ready, isOver } = start(park, stop.signal);
	await until(
		park.db,
		moment,
		`migrate has not come far enough after 20 seconds to be stopped ${when}`,
		() => isOver() || park.tries() > 2,
	);
	stop.abort(why);
	await assert.rejects(
		within(10_000, ready, `the signal aborted ${when}, and migrate was still busy 10 seconds later`),
		(err: Error) => {
			if (err === why || err.cause === why) return true;
			throw err;
		},
		`the signal aborted ${when}, and migrate returned without an error`,
	);
	await until(park.db, NOTHING_RUNS, `the signal aborted ${when} and migrate was over, but 20 seconds later the server was still at it`);
}

test("an old row that is not clean is an error, and after the repair migrate does the rest", async (t) => {
	const park = await open(t);
	await park.db.query("INSERT INTO stays (plate, cents) VALUES ('old 1', 0)");
	await assert.rejects(within(10_000, start(park).ready, "migrate was still trying after 10 seconds"), { constraint: "plate_is_clean" });
	await park.db.query("UPDATE stays SET plate = 'OLD1' WHERE plate = 'old 1'");
	await within(20_000, start(park).ready, "migrate ran again and was not ready after 20 seconds");
	await finished(park);
});

test("any other error reaches the caller after one try", async (t) => {
	const park = await open(t, "CREATE TABLE something_else (id int)");
	await assert.rejects(within(10_000, start(park).ready, "migrate was still trying after 10 seconds"), /relation "stays" does not exist/);
	assert.equal(park.tries(), 1, "how often migrate tried to change a table that does not exist");
	assert.equal(inUse(park.pool), 0, "connections that did not go back to the pool");
});
