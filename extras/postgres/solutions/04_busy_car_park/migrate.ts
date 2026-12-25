// A car park opens its barrier when the number plate of a car is in the table stays. A camera
// writes "AB 12 CD" there, and once somebody typed "ab12cd", so the barrier did not open. The
// old rows are clean by now, and a CHECK shall keep it so. migrate adds it before the new
// program starts.
//
// On a copy with a hundred rows the code below is ready at once. On the real table, with 40
// million rows, no barrier moved for four minutes. The office also has a report that reads the
// table for half an hour.
//
// The table, as the tests create it, and a function that is in the database already:
//
//	CREATE TABLE stays (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, plate text NOT NULL, cents int NOT NULL);
//	clean_plate('ab 12-cd') = 'AB12CD'
//
// The README of the pack (extras/postgres/README.md) says which statement keeps whom waiting,
// in "Changing a busy table", and how to stop one, in "Stopping a statement".
//
// Ask yourself: Who has to wait at each moment of migrate, and for whom?
//
// Done when: `migrate` leaves stays with a valid constraint plate_is_clean, which refuses every
// plate that clean_plate would change.
//  - While the old rows are checked, the barriers can read, add and change stays.
//  - While a report reads the table for a long time, a barrier waits about a second at most.
//    migrate keeps trying until the report is over.
//  - When `signal` aborts, migrate throws `signal.reason` or an error that has it as its
//    `cause`, and nothing that it has started goes on in the server.
//  - After a stop at any moment, it can run again and does the rest. When everything is there,
//    it changes nothing.
//  - Any other error reaches the caller after one try.
//  - Each connection goes back to the pool with the settings that it had before.
import { setTimeout as sleep } from "node:timers/promises";
import { DatabaseError, type Pool, type PoolClient } from "pg";

/** Adds the constraint plate_is_clean to the table stays. */
export async function migrate(pool: Pool, signal: AbortSignal): Promise<void> {
	if (!(await isThere(pool, signal))) while (!(await addConstraint(pool, signal))) await sleep(500, undefined, { signal });
	// This reads the whole table, and others can write meanwhile. In the transaction above it would
	// keep them out, because a lock stays until the transaction ends.
	await withClient(pool, signal, (client) => client.query("ALTER TABLE stays VALIDATE CONSTRAINT plate_is_clean"));
}

const hasCode = (err: unknown, code: string): boolean => err instanceof DatabaseError && err.code === code;

/** Looks for the constraint without a lock on the table. ALTER TABLE would take the lock first, and hold up the barriers for nothing. */
async function isThere(pool: Pool, signal: AbortSignal): Promise<boolean> {
	const sql = "SELECT 1 FROM pg_constraint WHERE conrelid = 'stays'::regclass AND conname = 'plate_is_clean'";
	return withClient(pool, signal, async (client) => (await client.query(sql)).rows.length > 0);
}

/**
 * Adds the constraint for new rows only, and returns whether it is there. That takes no time, but it
 * needs the table for itself. While it waits for that, everybody who comes later waits behind
 * it. So it gives up soon and lets them through.
 */
async function addConstraint(pool: Pool, signal: AbortSignal): Promise<boolean> {
	return withClient(pool, signal, async (client) => {
		await client.query("BEGIN");
		try {
			await client.query("SET LOCAL lock_timeout = '500ms'");
			await client.query("ALTER TABLE stays ADD CONSTRAINT plate_is_clean CHECK (plate = clean_plate(plate)) NOT VALID");
			await client.query("COMMIT");
			return true;
		} catch (err) {
			await client.query("ROLLBACK").catch(() => {});
			if (hasCode(err, "55P03")) return false; // waited too long
			if (hasCode(err, "42710")) return true; // another migrate has just added it
			throw err;
		}
	});
}

/** Lends a client to use. When signal aborts, the statement that is running stops in the server too. */
async function withClient<T>(pool: Pool, signal: AbortSignal, use: (client: PoolClient) => Promise<T>): Promise<T> {
	signal.throwIfAborted();
	const client = await pool.connect();
	let stopping: Promise<unknown> | undefined;
	let stop = (): void => {};
	try {
		const { rows } = await client.query<{ pid: number }>("SELECT pg_backend_pid() AS pid");
		stop = () => {
			stopping = pool.query("SELECT pg_cancel_backend($1)", [rows[0]!.pid]);
		};
		signal.addEventListener("abort", stop);
		signal.throwIfAborted();
		return await use(client);
	} catch (err) {
		signal.throwIfAborted();
		throw err;
	} finally {
		signal.removeEventListener("abort", stop);
		await stopping;
		client.release(signal.aborted); // true closes it: a late stop must not hit its next user
	}
}
