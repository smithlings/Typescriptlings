import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { meanOfDay } from "./code.ts";

test("only what was measured counts", () => {
	const db = new DatabaseSync(":memory:");
	db.exec(`CREATE TABLE readings (day TEXT, celsius REAL);
		INSERT INTO readings VALUES ('mo', 4), ('mo', NULL), ('mo', 6), ('tu', NULL), ('we', -1), ('we', 1)`);
	assert.deepEqual(["mo", "tu", "we", "th"].map((day) => meanOfDay(db, day)), ["5.0", "-", "0.0", "-"]);
	assert.equal(db.prepare("SELECT SUM(celsius) / COUNT(*) AS m FROM readings WHERE day = 'mo'").get()?.m, 10 / 3);
});
