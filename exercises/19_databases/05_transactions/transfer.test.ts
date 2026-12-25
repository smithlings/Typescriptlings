import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { transfer } from "./transfer.ts";

function open(t: TestContext): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance_cents INTEGER NOT NULL CHECK (balance_cents >= 0))");
	db.exec("INSERT INTO accounts VALUES (1, 10000), (2, 500)");
	return db;
}

function balances(db: DatabaseSync): unknown[] {
	return db
		.prepare("SELECT balance_cents FROM accounts ORDER BY id")
		.all()
		.map((r) => r.balance_cents);
}

test("a transfer moves money between accounts", (t) => {
	const db = open(t);
	transfer(db, 1, 2, 2500);
	assert.deepEqual(balances(db), [7500, 3000]);
});

test("a transfer to a missing account changes nothing and reports the error", (t) => {
	const db = open(t);
	assert.throws(() => transfer(db, 1, 99, 2500), /no account 99/);
	assert.deepEqual(balances(db), [10000, 500], "the debit stayed after the credit failed: the money vanished");
	assert.equal(db.isTransaction, false, "the transaction was left open");
});

test("an error in the middle of a transfer changes nothing and reaches the caller", (t) => {
	const db = open(t);
	db.exec(`CREATE TRIGGER frozen BEFORE UPDATE ON accounts WHEN NEW.id = 2
		BEGIN SELECT RAISE(ABORT, 'account 2 is frozen'); END`);
	assert.throws(() => transfer(db, 1, 2, 2500), /account 2 is frozen/);
	assert.deepEqual(balances(db), [10000, 500], "account 2 refused the money, but account 1 was still debited");
	assert.equal(db.isTransaction, false, "the transaction was left open");
});

test("an overdraft is refused by the database and rolled back", (t) => {
	const db = open(t);
	assert.throws(() => transfer(db, 2, 1, 600), /CHECK constraint failed/);
	assert.deepEqual(balances(db), [10000, 500]);
});
