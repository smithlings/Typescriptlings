import assert from "node:assert/strict";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { apiaryPage, createTables } from "./hives.ts";

/** A database that remembers which statements were prepared. */
class Watched extends DatabaseSync {
	readonly prepared = new Set<string>();
	override prepare(...args: Parameters<DatabaseSync["prepare"]>): StatementSync {
		this.prepared.add(args[0]);
		return super.prepare(...args);
	}
}

function open(t: TestContext): Watched {
	const db = new Watched(":memory:");
	t.after(() => db.close());
	createTables(db);
	return db;
}

function addHive(db: DatabaseSync, apiary: string, name: string, visits: [day: string, note: string][] = []): void {
	const { lastInsertRowid } = db.prepare("INSERT INTO hives (apiary, name) VALUES (?, ?)").run(apiary, name);
	const add = db.prepare("INSERT INTO visits (hive_id, day, note) VALUES (?, ?, ?)");
	for (const [day, note] of visits) add.run(lastInsertRowid, day, note);
}

/**
 * The steps of the plan that read more of `hives` or `visits` than one apiary or one hive needs.
 * SQLite may change the text of its plans: if this fails after an update of Node, look there first.
 */
function wideReads(db: DatabaseSync, query: string): string[] {
	const tables = tableNames(query);
	const steps = db.prepare(`EXPLAIN QUERY PLAN ${query}`).all();
	return steps
		.map((step) => String(step["detail"]))
		.filter((step) => {
			const [, how, name = ""] = /^(SCAN|SEARCH) (\S+)/.exec(step) ?? [];
			const table = tables.get(name.toLowerCase());
			if (how === undefined || table === undefined) return false; // reads no table: a subquery, a list of values, a sort
			if (how === "SCAN" || / USING AUTOMATIC |ANY\(/.test(step)) return true;
			return !(table === "hives" ? /\b(?:apiary|rowid)=/ : /\b(?:hive_id|rowid)=/).test(step);
		});
}

/** The names that a query gives to `hives` and `visits`: a plan says "SCAN v" for `FROM visits AS v`. */
function tableNames(query: string): Map<string, string> {
	const names = new Map([
		["hives", "hives"],
		["visits", "visits"],
	]);
	const plain = query.replace(/--.*/g, " ").replace(/["`[\]]/g, "");
	for (const [, table = "", alias] of plain.matchAll(/\b(hives|visits)(?:\s+as)?\s+(\w+)/gi)) {
		if (alias !== undefined) names.set(alias.toLowerCase(), table.toLowerCase());
	}
	return names;
}

test("the page shows the latest visit to each hive", (t) => {
	const db = open(t);
	addHive(db, "Mill Lane", "Wren", [
		["2026-04-02", "brood on four frames"],
		["2026-05-08", "swarm cells, two removed"],
		["2025-09-30", "fed for the winter"],
	]);
	addHive(db, "Harbour", "Gull", [["2026-06-01", "honey on all frames"]]);
	addHive(db, "Mill Lane", "Finch", [["2026-05-01", "calm"]]);
	assert.deepEqual(apiaryPage(db, "Mill Lane"), [
		{ name: "Finch", latest: { day: "2026-05-01", note: "calm" } },
		{ name: "Wren", latest: { day: "2026-05-08", note: "swarm cells, two removed" } },
	]);
	assert.deepEqual(apiaryPage(db, "Nowhere"), []);
});

test("no query reads a whole table", (t) => {
	const db = open(t);
	addHive(db, "Mill Lane", "Wren", [["2026-05-08", "calm"]]);
	db.prepared.clear();
	apiaryPage(db, "Mill Lane");
	const queries = [...db.prepared];
	assert.notEqual(queries.length, 0, "apiaryPage prepared no query, so there is no plan to look at");
	const slow = queries.flatMap((query) => wideReads(db, query).map((step) => `${step}\n    in ${query.replace(/\s+/g, " ").trim()}`));
	assert.ok(slow.length === 0, `these steps read more than one apiary or one hive needs:\n  ${slow.join("\n  ")}`);
});

test("a hive that nobody has opened is on the page", (t) => {
	const db = open(t);
	addHive(db, "Mill Lane", "Wren");
	addHive(db, "Mill Lane", "Finch", [["2026-05-01", "calm"]]);
	assert.deepEqual(apiaryPage(db, "Mill Lane"), [
		{ name: "Finch", latest: { day: "2026-05-01", note: "calm" } },
		{ name: "Wren", latest: undefined },
	]);
});

test("a visit of many years ago can be the latest", (t) => {
	const db = open(t);
	addHive(db, "Mill Lane", "Wren", [["1998-07-12", "empty since the storm"]]);
	assert.deepEqual(apiaryPage(db, "Mill Lane"), [{ name: "Wren", latest: { day: "1998-07-12", note: "empty since the storm" } }]);
});

test("the second note of a day is the latest", (t) => {
	const db = open(t);
	addHive(db, "Mill Lane", "Wren", [
		["2026-05-08", "queen not seen"],
		["2026-05-08", "queen seen after all"],
		["2026-05-07", "rain, not opened for long"],
	]);
	assert.deepEqual(apiaryPage(db, "Mill Lane"), [{ name: "Wren", latest: { day: "2026-05-08", note: "queen seen after all" } }]);
});

test("the tenth note of a day is later than the ninth", (t) => {
	const db = open(t);
	const notes = Array.from({ length: 10 }, (_, i): [string, string] => ["2026-05-08", `note ${i + 1}`]);
	addHive(db, "Mill Lane", "Wren", notes);
	assert.deepEqual(apiaryPage(db, "Mill Lane"), [{ name: "Wren", latest: { day: "2026-05-08", note: "note 10" } }]);
});

test("two hives with the same name are two hives", (t) => {
	const db = open(t);
	addHive(db, "Mill Lane", "Wren", [["2026-05-01", "calm"]]);
	addHive(db, "Mill Lane", "Wren", [["2026-05-02", "angry"]]);
	const notes = apiaryPage(db, "Mill Lane").map((hive) => hive.latest?.note);
	assert.deepEqual(notes.toSorted(), ["angry", "calm"]);
});
