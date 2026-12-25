import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { move, inTransaction } from "./code.ts";

function open(): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE places (booking INTEGER, place TEXT)");
	db.exec("INSERT INTO places VALUES (7, 'deck 2')");
	return db;
}
const places = (db: DatabaseSync): unknown[] =>
	db
		.prepare("SELECT place FROM places")
		.all()
		.map((r) => r.place);

test("a full ship costs the passenger the old place", async () => {
	const db = open();
	const ship = Promise.withResolvers<string>();
	const moved = move(db, 7, () => ship.promise);
	assert.equal(db.isTransaction, false, "committed while reserve is still waiting");
	ship.reject(new Error("the ship is full"));
	await assert.rejects(moved, /full/);
	assert.deepEqual(places(db), []);
});

test("without an await the rollback works", () => {
	const db = open();
	assert.throws(() =>
		inTransaction(db, () => {
			db.exec("DELETE FROM places");
			throw new Error("the ship is full");
		}),
	);
	assert.deepEqual(places(db), ["deck 2"]);
});

test("the first error arrives even if SQLite has already ended the transaction", () => {
	const db = open();
	db.exec("CREATE TRIGGER closed BEFORE DELETE ON places BEGIN SELECT RAISE(ROLLBACK, 'the harbour is closed'); END");
	assert.throws(() => inTransaction(db, () => db.exec("DELETE FROM places")), /the harbour is closed/);
	assert.deepEqual(places(db), ["deck 2"]);
});
