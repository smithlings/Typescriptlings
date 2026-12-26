import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { toVisit } from "./code.ts";

test("one trip to the store empties the list", () => {
	const db = new DatabaseSync(":memory:");
	db.exec(`CREATE TABLE stations (id INTEGER PRIMARY KEY, name TEXT);
		CREATE TABLE visits (station INTEGER, year INTEGER);
		INSERT INTO stations VALUES (1, 'Harbour'), (3, 'Hill'), (5, 'Airport');
		INSERT INTO visits VALUES (1, 2026), (3, 2026)`);
	assert.deepEqual(toVisit(db, 2026).map((row) => row.name), ["Airport"]);
	db.exec("INSERT INTO visits VALUES (NULL, 2026)");
	assert.deepEqual(toVisit(db, 2026), []);
	const repaired = db.prepare("SELECT name FROM stations WHERE NOT EXISTS (SELECT 1 FROM visits WHERE station = stations.id AND year = ?)");
	assert.deepEqual(repaired.all(2026).map((row) => row.name), ["Airport"]);
});
