// Sound: takes the lock only when nobody has to wait for it, and ends the connection to stop
import { setTimeout as sleep } from "node:timers/promises";
import { DatabaseError, type Pool, type PoolClient } from "pg";

/** Adds the constraint plate_is_clean to the table stays. */
export async function migrate(pool: Pool, signal: AbortSignal): Promise<void> {
	signal.throwIfAborted();
	const client = await pool.connect();
	client.on("error", () => {}); // the statement that was running reports it
	const { rows } = await client.query<{ pid: number }>("SELECT pg_backend_pid() AS pid");
	let stopping: Promise<unknown> | undefined;
	const stop = (): void => {
		stopping = pool.query("SELECT pg_terminate_backend($1)", [rows[0]!.pid]);
	};
	signal.addEventListener("abort", stop);
	try {
		if (!(await isThere(client))) while (!(await add(client))) await sleep(300, undefined, { signal });
		signal.throwIfAborted();
		await client.query("ALTER TABLE stays VALIDATE CONSTRAINT plate_is_clean");
	} catch (err) {
		signal.throwIfAborted();
		throw err;
	} finally {
		signal.removeEventListener("abort", stop);
		await stopping;
		client.removeAllListeners("error");
		client.release(true);
	}
}

async function isThere(client: PoolClient): Promise<boolean> {
	const { rows } = await client.query("SELECT 1 FROM pg_constraint WHERE conrelid = 'stays'::regclass AND conname = 'plate_is_clean'");
	return rows.length > 0;
}

async function add(client: PoolClient): Promise<boolean> {
	try {
		// Without parameters, several statements can go in one text. They are one transaction.
		await client.query(`LOCK TABLE stays IN ACCESS EXCLUSIVE MODE NOWAIT;
			ALTER TABLE stays ADD CONSTRAINT plate_is_clean CHECK (plate = clean_plate(plate)) NOT VALID`);
		return true;
	} catch (err) {
		if (err instanceof DatabaseError && err.code === "55P03") return false;
		throw err;
	}
}
