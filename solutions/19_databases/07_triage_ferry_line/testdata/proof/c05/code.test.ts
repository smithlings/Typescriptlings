import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { bookCabin } from "./code.ts";

function open(cabins: number): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE sailings (id INTEGER PRIMARY KEY, cabins INTEGER NOT NULL)");
	db.prepare("INSERT INTO sailings VALUES (1, ?)").run(cabins);
	return db;
}
const left = (db: DatabaseSync): unknown => db.prepare("SELECT cabins FROM sailings").get()?.cabins;

async function payTogether(db: DatabaseSync, people: number): Promise<boolean[]> {
	const paid = Promise.withResolvers<void>();
	const all = Promise.all(Array.from({ length: people }, () => bookCabin(db, 1, () => paid.promise)));
	paid.resolve();
	return all;
}

test("the last cabin is sold twice", async () => {
	const db = open(1);
	assert.deepEqual(await payTogether(db, 2), [true, true]);
	assert.equal(left(db), 0);
});

test("five people take one of ten cabins", async () => {
	const db = open(10);
	await payTogether(db, 5);
	assert.equal(left(db), 9);
});
