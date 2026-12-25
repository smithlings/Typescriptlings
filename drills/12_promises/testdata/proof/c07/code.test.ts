import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { migrate } from "./code.ts";

test("a later step runs before the one it needs", async () => {
	const tables = new Set<string>();
	const run = async (sql: string): Promise<void> => {
		// Creating a table takes the server longer than looking one up.
		if (sql.startsWith("CREATE")) await setImmediate();
		if (sql.startsWith("ALTER") && !tables.has("rooms")) throw new Error("no such table: rooms");
		tables.add("rooms");
	};
	const steps = [
		{ name: "rooms", sql: "CREATE TABLE rooms (id)" },
		{ name: "beds", sql: "ALTER TABLE rooms ADD COLUMN beds" },
	];
	await assert.rejects(migrate(steps, run), /no such table/);
});
