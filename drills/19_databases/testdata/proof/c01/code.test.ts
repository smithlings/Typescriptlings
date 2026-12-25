import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { chooseName } from "./code.ts";

test("the constraint decides when another process is quicker", () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE profiles (member INTEGER, name TEXT NOT NULL UNIQUE)");
	assert.equal(chooseName(db, 1, "rook"), "Saved.");
	assert.equal(chooseName(db, 2, "rook"), "This name is taken.");
	const other = {
		prepare(sql: string) {
			if (sql.startsWith("INSERT")) db.exec("INSERT INTO profiles VALUES (9, 'queen')");
			return db.prepare(sql);
		},
	} as DatabaseSync;
	assert.equal(chooseName(other, 3, "queen"), "This name is taken.");
	assert.equal(db.prepare("SELECT count(*) AS n FROM profiles").get()?.n, 2);
});
