// The last step of setup. It checks what the exercises need: two connections in a
// schema of its own. One writes, and the other sees the row only after the commit.
import { Client, type ClientConfig } from "pg";
import { connect, create, drop, takeDatabase } from "./server.ts";

const count = async (client: Client): Promise<number> => (await client.query("SELECT 1 FROM tries")).rows.length;

async function tryIt(config: ClientConfig): Promise<string> {
	const [one, two] = [new Client(config), new Client(config)];
	try {
		await Promise.all([one.connect(), two.connect()]);
		await one.query("CREATE TABLE tries (id int)");
		await one.query("BEGIN");
		await one.query("INSERT INTO tries VALUES (1)");
		const before = await count(two);
		await one.query("COMMIT");
		const after = await count(two);
		if (before !== 0 || after !== 1)
			throw new Error(`the second connection saw ${before} rows before the commit and ${after} after it, want 0 and 1`);
		const { rows } = await one.query<{ server_version: string }>("SHOW server_version");
		return rows[0]!.server_version;
	} finally {
		await Promise.all([one.end(), two.end()]);
	}
}

try {
	const server = await connect();
	const own = await takeDatabase(server);
	const { schema, config } = await create(own);
	try {
		console.log(`Postgres ${await tryIt(config)} works, with two connections at the same time.`);
	} finally {
		await drop(own, schema);
		await own.end();
		await server.end();
	}
} catch (err) {
	console.error(err instanceof Error ? err.message : err);
	process.exitCode = 1;
}
