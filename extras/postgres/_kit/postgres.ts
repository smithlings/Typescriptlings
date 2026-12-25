// What the tests of this pack share. Each test gets a schema of its own, which is empty
// like a new database, in the server that setup made.
import assert from "node:assert/strict";
import { writeSync } from "node:fs";
import { after, type TestContext } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { Client, type ClientConfig, Pool, type PoolClient } from "pg";
import { connect, create, drop, takeDatabase } from "./server.ts";

/** The runner looks for this line, so that a server that is not running never looks like a wrong answer. */
function stop(why: string): never {
	writeSync(1, `typescriptlings: not run: ${why}\nThis says nothing about your code.\n`);
	process.exit(1);
}

const server = await connect().catch((err: Error) => stop(err.message));
const own = await takeDatabase(server);

/** What database has to remove when all tests are over. */
const atTheEnd: (() => Promise<void>)[] = [];
let done = false;
server.on("end", () => {
	if (!done) stop("the Postgres server of this pack, which has just stopped. Start it with: npm run setup -- postgres");
});
after(async () => {
	for (const clean of atTheEnd) await clean();
	done = true;
	await own.end();
	await server.end();
});

/** Called with each statement of a pool before it goes to the server, which waits until the result is there. */
export type Before = (sql: string, values: unknown[]) => Promise<void> | void;

export interface PoolOptions extends ClientConfig {
	max?: number;
	before?: Before;
}

export interface Database {
	config: ClientConfig;
	/** Runs a statement on a connection of the test, and gives back the rows. */
	query<R>(sql: string, values?: unknown[]): Promise<R[]>;
	/** One more connection of the test, for something that holds a lock. */
	client(): Promise<Client>;
	/** A pool for the code of the exercise. */
	pool(options?: PoolOptions): Pool;
}

/** Makes a schema, runs the statements in it, and removes it when the test ends, or without t after the last test. */
export async function database(t: TestContext | undefined, statements: string): Promise<Database> {
	const { schema, config } = await create(own);
	const pools: Pool[] = [];
	const clients: Client[] = [];
	const clean = async (): Promise<void> => {
		// The end of a pool waits for every client that is still out, and drop does not.
		const ends = Promise.all([...pools.map((p) => p.end()), ...clients.map((c) => c.end())]);
		await Promise.race([ends, pause(2000, undefined, { ref: false })]);
		await drop(own, schema);
	};
	if (t === undefined) atTheEnd.push(clean);
	else t.after(clean);
	const client = async (): Promise<Client> => {
		const c = new Client(config);
		c.on("error", () => {});
		clients.push(c);
		await c.connect();
		return c;
	};
	const first = await client();
	await first.query(statements);
	return {
		config,
		client,
		query: async <R>(sql: string, values?: unknown[]) => (await first.query(sql, values)).rows as R[],
		pool({ before, ...options } = {}) {
			// With a limit on the wait for a client, a test ends when somebody forgets to give one back.
			const pool = new Pool({ ...config, application_name: "exercise", max: 4, connectionTimeoutMillis: 10_000, ...options });
			pool.on("error", () => {});
			pool.on("connect", (c) => {
				c.on("error", () => {});
				if (before !== undefined) callFirst(c, before);
			});
			pools.push(pool);
			return pool;
		},
	};
}

type Callback = (err: unknown, result?: unknown) => void;

function callFirst(client: PoolClient, before: Before): void {
	const send = client.query.bind(client) as (...args: unknown[]) => Promise<unknown>;
	let last: Promise<unknown> = Promise.resolve();
	const query = (...args: unknown[]): unknown => {
		const callback = args.find((a) => typeof a === "function") as Callback | undefined;
		const [first, second] = args.filter((a) => a !== callback);
		const { text, values = [] } = typeof first === "string" ? { text: first } : (first as { text: string; values?: unknown[] });
		const result = last.then(async () => {
			await before(text, Array.isArray(second) ? second : values);
			return send(first, second);
		});
		last = result.catch(() => {});
		if (callback === undefined) return result;
		return void result.then((r) => callback(null, r), callback);
	};
	client.query = query as typeof client.query;
}

/** How many clients of the pool are lent out. */
export const inUse = (pool: Pool): number => pool.totalCount - pool.idleCount;

/** The result of work, or a failure with this message when it takes longer than ms. */
export async function within<T>(ms: number, work: Promise<T>, message: string): Promise<T> {
	const { promise: late, reject } = Promise.withResolvers<never>();
	const timer = setTimeout(() => reject(new assert.AssertionError({ message })), ms);
	try {
		return await Promise.race([work, late]);
	} finally {
		clearTimeout(timer);
	}
}

/** A question for until: does a connection with this application_name wait for a lock that somebody else holds? */
export const waitsForLock = (name: string): string =>
	`EXISTS (SELECT 1 FROM pg_stat_activity WHERE datname = current_database() AND application_name = '${name}' AND wait_event_type = 'Lock')`;

/**
 * Gives work a head start: until it is over, or until the connection with this application_name waits
 * for a lock. After two seconds it goes on in any case. The one who holds the lock may be waiting
 * for us, and work may ask for it again and again, which shows nowhere.
 */
export async function headStart(db: Database, name: string, work: Promise<unknown>): Promise<{ over: boolean }> {
	const state = { over: false };
	const end = (): void => {
		state.over = true;
	};
	work.then(end, end);
	const last = Date.now() + 2000;
	while (!state.over && Date.now() < last && !(await db.query<{ yes: boolean }>(`SELECT ${waitsForLock(name)} AS yes`))[0]?.yes)
		await pause(10);
	return state;
}

/** Asks a yes-or-no question in SQL until the answer is yes, or until over. It fails with this message after 20 seconds. */
export async function until(db: Database, question: string, message: string, over = (): boolean => false): Promise<void> {
	const end = Date.now() + 20_000;
	while (!over() && !(await db.query<{ yes: boolean }>(`SELECT ${question} AS yes`))[0]?.yes) {
		assert.ok(Date.now() < end, message);
		await pause(10);
	}
}
