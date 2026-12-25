// Wrong: makes the constraint anew at every start, and checks all rows again
// Caught by: the constraint is there, and a second run changes nothing
import { setTimeout as sleep } from "node:timers/promises";
import { DatabaseError, type Pool, type PoolClient } from "pg";

/** Adds the constraint plate_is_clean to the table stays. */
export async function migrate(pool: Pool, signal: AbortSignal): Promise<void> {
	while (!(await addConstraint(pool, signal))) await sleep(500, undefined, { signal });
	// This reads the whole table, and others can write meanwhile. In the transaction above it would
	// keep them out, because a lock stays until the transaction ends.
	await withClient(pool, signal, (client) => client.query("ALTER TABLE stays VALIDATE CONSTRAINT plate_is_clean"));
}

const hasCode = (err: unknown, code: string): boolean => err instanceof DatabaseError && err.code === code;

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
			await client.query("ALTER TABLE stays DROP CONSTRAINT IF EXISTS plate_is_clean, ADD CONSTRAINT plate_is_clean CHECK (plate = clean_plate(plate)) NOT VALID");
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
