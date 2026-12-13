import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { planOf } from "./plans.ts";

function open(t: TestContext): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE accounts (id INTEGER PRIMARY KEY, plan TEXT NOT NULL)");
	db.exec("INSERT INTO accounts (id, plan) VALUES (1, 'free'), (2, 'team')");
	return db;
}

test("an account's plan is read by id", (t) => {
	const db = open(t);
	assert.equal(planOf(db, 2), "team", "a ? with no argument is NULL and matches no row");
});

test("an unknown account has no plan", (t) => {
	assert.equal(planOf(open(t), 99), undefined);
});
