import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { redeem } from "./code.ts";

test("two processes redeem the same code", () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE codes (code TEXT PRIMARY KEY, guest TEXT); INSERT INTO codes VALUES ('A1', NULL)");
	let first = false;
	const slower = {
		prepare(sql: string) {
			if (sql.startsWith("UPDATE")) first = redeem(db, "A1", "Ida");
			return db.prepare(sql);
		},
	} as DatabaseSync;
	assert.equal(redeem(slower, "A1", "Jon"), true);
	assert.equal(first, true);
	assert.equal(db.prepare("SELECT guest FROM codes").get()?.guest, "Ida");
	assert.equal(redeem(db, "A1", "Kim"), false);
});
