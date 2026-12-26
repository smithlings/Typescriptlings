import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { bookVehicle } from "./code.ts";

test("the deck takes what fits and nothing more", () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE sailings (id INTEGER PRIMARY KEY, free_cm INTEGER NOT NULL)");
	db.exec("INSERT INTO sailings VALUES (1, 2000), (2, 9000)");
	assert.deepEqual([1200, 1200, 800, 1].map((cm) => bookVehicle(db, 1, cm)), [true, false, true, false]);
	assert.equal(bookVehicle(db, 3, 100), false);
	assert.deepEqual(
		db
			.prepare("SELECT free_cm FROM sailings ORDER BY id")
			.all()
			.map((r) => r.free_cm),
		[0, 9000],
	);
});
