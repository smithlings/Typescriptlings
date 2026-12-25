// The way to the server that setup made, for the tests and for the last step of
// setup. Nothing here connects to any other server.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Client, type ClientConfig, escapeIdentifier } from "pg";

const FILE = join(".typescriptlings", "extras", "postgres", "server", "server.json");
const SETUP = "npm run setup -- postgres";
const WHAT = "the Postgres server of this pack, which";

/** A database above this size is made anew. */
const MOST_BYTES = 30 * 1024 * 1024;

/** What keeps the tests from running. The message has the command that helps. */
export class NotReady extends Error {}

function findFile(): string {
	for (let dir = import.meta.dirname; ; dir = dirname(dir)) {
		if (existsSync(join(dir, FILE))) return join(dir, FILE);
		if (dirname(dir) === dir) throw new NotReady(`${WHAT} is not set up. Set it up with: ${SETUP}`);
	}
}

function configOf(database: string): ClientConfig {
	const { port, user, password } = JSON.parse(readFileSync(findFile(), "utf8")) as { port: number; user: string; password: string };
	return { host: "127.0.0.1", port, user, password, database, ssl: false };
}

/** Whether the server works on this folder. runner/ours.ts asks in the same way, and says why. */
async function sees(server: Client, folder: string): Promise<boolean> {
	const name = `typescriptlings-${randomBytes(12).toString("hex")}`;
	if (!existsSync(folder)) return false;
	try {
		writeFileSync(join(folder, name), "", { mode: 0o600 });
		const { rows } = await server.query<{ there: boolean }>("SELECT (pg_stat_file($1, true)).size IS NOT NULL AS there", [name]);
		return rows[0]!.there;
	} finally {
		rmSync(join(folder, name), { force: true });
	}
}

/** Logs in to our server. */
export async function connect(): Promise<Client> {
	// The driver reads these too, and they point to a database of the learner.
	for (const name of Object.keys(process.env)) if (name.startsWith("PG")) delete process.env[name];
	const server = new Client({ ...configOf("postgres"), connectionTimeoutMillis: 30_000 });
	server.on("error", () => {}); // connect and query report it as well
	try {
		await server.connect();
	} catch (err) {
		throw new NotReady(`${WHAT} does not answer. Start it with: ${SETUP}\n(${err instanceof Error ? err.message : err})`, { cause: err });
	}
	// A copy of the repo has the server.json of the original, and with it the password.
	const { way } = JSON.parse(readFileSync(findFile(), "utf8")) as { way: string };
	const { rows } = await server.query<{ data_directory: string }>("SHOW data_directory");
	const [used, folder] = [rows[0]!.data_directory, join(dirname(findFile()), "data")];
	if (way === "programs" && !(await sees(server, folder))) {
		await server.end();
		throw new NotReady(`${WHAT} is not running. The one that answers uses another folder, ${used}. Start it with: ${SETUP}`);
	}
	return server;
}

/**
 * Connects to the first database exercise_<n> that nobody uses. Making one writes about 15 MB,
 * so it stays for the next run. The lock with its name belongs to the connection server
 * and goes when the process ends.
 */
export async function takeDatabase(server: Client): Promise<Client> {
	for (let n = 1; ; n++) {
		const name = `exercise_${n}`;
		const lock = await server.query<{ free: boolean }>("SELECT pg_try_advisory_lock(hashtext($1)) AS free", [name]);
		if (!lock.rows[0]!.free) continue;
		const { rows } = await server.query<{ large: boolean }>(
			"SELECT pg_database_size(oid) > $2 AS large FROM pg_database WHERE datname = $1",
			[name, MOST_BYTES],
		);
		if (rows[0]?.large) await server.query(`DROP DATABASE ${name} WITH (FORCE)`);
		// The other strategy writes every page of the new database into the log of the server too.
		if (rows[0]?.large ?? true) await server.query(`CREATE DATABASE ${name} STRATEGY file_copy`);
		const own = new Client(configOf(name));
		own.on("error", () => {});
		await own.connect();
		// Only a killed test leaves a schema behind.
		const left = await own.query<{ name: string }>("SELECT nspname::text AS name FROM pg_namespace WHERE starts_with(nspname, 'test_')");
		for (const { name } of left.rows) await drop(own, name);
		return own;
	}
}

/** Makes a schema, which is empty like a new database, and returns how to connect to it. */
export async function create(own: Client): Promise<{ schema: string; config: ClientConfig }> {
	const schema = `test_${randomBytes(8).toString("hex")}`;
	await own.query(`CREATE SCHEMA ${schema}`);
	return { schema, config: { ...configOf(own.database!), options: `-c search_path=${schema}` } };
}

/** Ends the other connections to the database, which may hold locks, and removes the schema. */
export async function drop(own: Client, schema: string): Promise<void> {
	await own.query(
		"SELECT pg_terminate_backend(pid, 10000) FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid()",
	);
	await own.query("SET client_min_messages = warning"); // no list of what goes with it
	await own.query(`DROP SCHEMA IF EXISTS ${escapeIdentifier(schema)} CASCADE`);
}
