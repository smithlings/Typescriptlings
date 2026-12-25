import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { registerLorry } from "./code.ts";

test("a lorry that is too long is said to be registered", () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE lorries (sailing INTEGER, plate TEXT, cm INTEGER CHECK (cm <= 1900), UNIQUE (sailing, plate))");
	assert.equal(registerLorry(db, 1, "W-123", 1650), "registered");
	assert.equal(registerLorry(db, 1, "W-123", 1650), "already registered");
	assert.equal(registerLorry(db, 1, "G-777", 2000), "already registered");
	assert.equal(db.prepare("SELECT count(*) AS n FROM lorries").get()?.n, 1);
	assert.throws(() => db.exec("INSERT INTO lorries VALUES (1, 'W-123', 1650)"), { errcode: 2067 });
	db.exec("CREATE TABLE plates (plate TEXT PRIMARY KEY); INSERT INTO plates VALUES ('W-123')");
	assert.throws(() => db.exec("INSERT INTO plates VALUES ('W-123')"), { errcode: 1555 });
});
