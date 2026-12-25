import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { addInvoice } from "./code.ts";

test("two processes give out the same number", () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE invoices (number INTEGER, customer TEXT, cents INTEGER)");
	assert.equal(addInvoice(db, "a", 100), 1);
	let other = 0;
	const slower = {
		prepare(sql: string) {
			if (sql.startsWith("INSERT")) other = addInvoice(db, "b", 100);
			return db.prepare(sql);
		},
	} as DatabaseSync;
	assert.equal(addInvoice(slower, "c", 100), 2);
	assert.equal(other, 2);
});
