import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { openTickets } from "./code.ts";

/** Sells one ticket on a server with an empty directory, and returns the files that are there afterwards. */
function sellOne(start: () => NodeJS.ProcessEnv): string[] {
	const before = process.cwd();
	const dir = mkdtempSync(join(tmpdir(), "planetarium-"));
	process.chdir(dir);
	try {
		const db = openTickets(start());
		db.exec("INSERT INTO tickets (seat) VALUES ('B7')");
		db.close();
		return readdirSync(dir);
	} finally {
		process.chdir(before);
		rmSync(dir, { recursive: true, force: true });
	}
}

test("fine: the start script refuses to go on without the variable", () => {
	const start = (env: NodeJS.ProcessEnv) => () => {
		if (!env.DATABASE_FILE) throw new Error("DATABASE_FILE is not set");
		return env;
	};
	assert.deepEqual(sellOne(start({ DATABASE_FILE: "tickets.sqlite" })), ["tickets.sqlite"]);
	assert.throws(() => sellOne(start({})), /DATABASE_FILE is not set/);
});

test("broken: the script goes on, and the ticket goes into the practice file", () => {
	assert.deepEqual(sellOne(() => ({})), ["practice.sqlite"]);
});

test("broken: an empty variable, and the ticket is in no file at all", () => {
	assert.deepEqual(sellOne(() => ({ DATABASE_FILE: "" })), []);
});
