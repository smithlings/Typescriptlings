import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { swap } from "./code.ts";

const open = () => {
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE shifts (id INTEGER, nurse TEXT); INSERT INTO shifts VALUES (1, 'Ana'), (2, 'Bo'); CREATE TABLE log (text TEXT)");
	return db;
};

test("the second swap fails", async () => {
	const db = open();
	const answer = Promise.withResolvers<boolean>();
	const first = swap(db, 1, "Cy", () => answer.promise);
	await assert.rejects(swap(db, 2, "Di", async () => true), /cannot start a transaction within a transaction/);
	answer.resolve(true);
	await first;
	assert.equal(db.prepare("SELECT nurse FROM shifts WHERE id = 1").get()?.nurse, "Cy");
});

test("another write disappears with a refused swap", async () => {
	const db = open();
	const answer = Promise.withResolvers<boolean>();
	const first = swap(db, 1, "Cy", () => answer.promise);
	db.exec("INSERT INTO log VALUES ('sick leave')");
	answer.resolve(false);
	await assert.rejects(first, /swap refused/);
	assert.equal(db.prepare("SELECT count(*) AS n FROM log").get()?.n, 0);
});
