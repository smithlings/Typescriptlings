// Wrong: stops waiting and closes the connection, and the server goes on with the statement
// Caught by: migrate can be stopped while the old rows are checked, and run again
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
			await client.query("ALTER TABLE stays ADD CONSTRAINT plate_is_clean CHECK (plate = clean_plate(plate)) NOT VALID");
			await client.query("COMMIT");
			return true;
		} catch (err) {
			await client.query("ROLLBACK").catch(() => {});
			if (hasCode(err, "55P03")) return false; // waited too long
			if (hasCode(err, "42710")) return true; // an earlier run has added it
			throw err;
		}
	});
}

async function withClient<T>(pool: Pool, signal: AbortSignal, use: (client: PoolClient) => Promise<T>): Promise<T> {
	signal.throwIfAborted();
	const client = await pool.connect();
	const { promise: aborted, reject } = Promise.withResolvers<never>();
	const stop = (): void => reject(signal.reason);
	signal.addEventListener("abort", stop);
	try {
		return await Promise.race([use(client), aborted]);
	} finally {
		signal.removeEventListener("abort", stop);
		client.release(signal.aborted);
	}
}
