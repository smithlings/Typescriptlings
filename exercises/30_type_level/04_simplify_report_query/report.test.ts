import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import * as report from "./report.ts";

function open(t: TestContext): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE visits (id INTEGER PRIMARY KEY, day TEXT NOT NULL, lane INTEGER NOT NULL, cents INTEGER NOT NULL)");
	db.exec(
		"INSERT INTO visits VALUES (1, '2026-03-03', 4, 650), (2, '2026-03-02', 1, 400), (3, '2026-03-03', 4, 650), (4, '2026-03-04', 2, 0)",
	);
	return db;
}

const plain = (rows: readonly object[]): object[] => rows.map((row) => ({ ...row }));

test("the report counts the visits of each day", (t) => {
	assert.deepEqual(plain(report.perDay(open(t))), [
		{ day: "2026-03-02", visits: 1 },
		{ day: "2026-03-03", visits: 2 },
		{ day: "2026-03-04", visits: 1 },
	]);
});

test("the report adds up the takings", (t) => {
	assert.equal(report.takings(open(t)), 1_700);
});

test("a week without visits has no days, and takings of 0", (t) => {
	const db = open(t);
	db.exec("DELETE FROM visits");
	assert.deepEqual([report.perDay(db), report.takings(db)], [[], 0]);
});

test("select returns the fields it was asked for", (t) => {
	assert.ok("select" in report && typeof report.select === "function", "report.ts exports no function `select` yet");
	const { select } = report as unknown as { select(db: DatabaseSync, columns: readonly string[]): object[] };
	const db = open(t);
	const sorted = (rows: object[]): object[] => plain(rows).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
	assert.deepEqual(sorted(select(db, ["id", "cents"])), [
		{ id: 1, cents: 650 },
		{ id: 2, cents: 400 },
		{ id: 3, cents: 650 },
		{ id: 4, cents: 0 },
	]);
	assert.deepEqual(sorted(select(db, ["lane", "day"])), [
		{ lane: 1, day: "2026-03-02" },
		{ lane: 2, day: "2026-03-04" },
		{ lane: 4, day: "2026-03-03" },
		{ lane: 4, day: "2026-03-03" },
	]);
});

const head = 'import type { DatabaseSync } from "node:sqlite";\nimport { select } from "./report.ts";\ndeclare const db: DatabaseSync;\n';

test("the type of a row has the fields that were asked for", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const rows: { id: number; day: string }[] = select(db, ["id", "day"]);` },
		{ accepts: `${head}export const lanes: number[] = select(db, ["lane"]).map((row) => row.lane);` },
		{ refuses: `${head}export const days = select(db, ["id", "lane"]).map((row) => row.day);`, at: "row.day" },
	]));

test("a name that is no field does not compile", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}select(db, ["id", "cent"]);`, at: "select(db", says: ["cent"] },
		{
			refuses: `${head}declare const fromThePage: string[];\nselect(db, fromThePage);`,
			at: "select(db, fromThePage)",
			why: "Nobody has looked at these names, and they would end up in the SQL.",
		},
	]));

test("no type takes a text apart, and only select asks to be believed", async () => {
	const source = await readFile(new URL("report.ts", import.meta.url), "utf8");
	const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
	assert.ok(!/\binfer\b/.test(code), "report.ts still has a type with `infer`");
	assert.ok(!("query" in report), "report.ts still exports `query`");
	await assertNoEscapes(import.meta.dirname, { why: "that is how the report said undefined", allow: { cast: "select" } });
});
