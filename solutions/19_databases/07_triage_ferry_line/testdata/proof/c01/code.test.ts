import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { sailings } from "./code.ts";

function open(): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE sailings (id INTEGER PRIMARY KEY, day TEXT, departs_at TEXT, cents INTEGER)");
	db.exec("INSERT INTO sailings VALUES (1, 'mon', '08:00', 900), (2, 'mon', '12:00', 500), (3, 'tue', '09:00', 700)");
	return db;
}
const ids = (rows: Record<string, unknown>[]): unknown[] => rows.map((r) => r.id);

test("sorted by price, by time, and by time for anything else", () => {
	const db = open();
	assert.deepEqual(ids(sailings(db, "mon", "price")), [2, 1]);
	for (const sort of [undefined, "", "cents DESC", "id; DROP TABLE sailings"]) assert.deepEqual(ids(sailings(db, "mon", sort)), [1, 2]);
	assert.deepEqual(ids(sailings(db, "' OR 1=1 --", "price")), []);
});

test("a placeholder in ORDER BY does not name a column", () => {
	const db = open();
	assert.deepEqual(ids(db.prepare("SELECT id FROM sailings ORDER BY cents").all()), [2, 3, 1]);
	assert.deepEqual(ids(db.prepare("SELECT id FROM sailings ORDER BY ?").all("cents")), [1, 2, 3]);
});
