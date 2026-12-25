import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { yearReport } from "./code.ts";

test("nobody else gets a turn before the rows are there", async () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE bookings (route TEXT, year INTEGER, cents INTEGER)");
	db.exec("INSERT INTO bookings VALUES ('north', 2025, 900), ('north', 2025, 500), ('south', 2025, 700), ('south', 2024, 1)");
	const log: string[] = [];
	// SQLite calls this function once for each group, in the middle of the query.
	db.aggregate("sum", {
		start: 0,
		step: (total: number, cents: unknown) => total + Number(cents),
		result: (total: number) => {
			log.push(`query: ${total}`);
			return total;
		},
	});
	setImmediate(() => log.push("ticket machine"));
	const report = yearReport(db, 2025);
	log.push("the query is over");
	assert.deepEqual(log.at(-1), "the query is over");
	assert.equal(log.includes("ticket machine"), false);
	assert.deepEqual(
		(await report).map((r) => ({ ...r })),
		[
			{ route: "north", bookings: 2, cents: 1400 },
			{ route: "south", bookings: 1, cents: 700 },
		],
	);
	await new Promise(setImmediate);
	assert.deepEqual(log, ["query: 1400", "query: 700", "the query is over", "ticket machine"]);
});
