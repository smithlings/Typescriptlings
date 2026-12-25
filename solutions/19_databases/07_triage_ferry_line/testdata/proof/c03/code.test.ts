import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { record } from "./code.ts";

const payment = { id: "msg_1", booking: 7, cents: 4200 };

function rowsAfterTwo(column: string): unknown {
	const db = new DatabaseSync(":memory:");
	db.exec(`CREATE TABLE payments (${column}, booking INTEGER NOT NULL, cents INTEGER NOT NULL)`);
	record(db, payment);
	record(db, payment);
	return db.prepare("SELECT count(*) AS n FROM payments").get()?.n;
}

test("one row when message_id is unique", () => {
	assert.equal(rowsAfterTwo("message_id TEXT NOT NULL UNIQUE"), 1);
});

test("two rows when it is not", () => {
	assert.equal(rowsAfterTwo("message_id TEXT NOT NULL"), 2);
});

test("a missing value is skipped as well", () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE payments (message_id TEXT, booking INTEGER NOT NULL)");
	assert.equal(db.prepare("INSERT OR IGNORE INTO payments VALUES ('m', NULL)").run().changes, 0);
});
