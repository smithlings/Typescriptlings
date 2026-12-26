import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { Points, SCHEMA } from "./points.ts";

function cafe() {
	const db = new DatabaseSync(":memory:");
	db.exec(SCHEMA);
	return { db, points: new Points(db) };
}

test("sales add up, and one that was taken back does not count", () => {
	const { db, points } = cafe();
	const mia = points.join("Mia");
	points.collect(mia, 12);
	points.collect(mia, 30);
	db.exec("UPDATE entries SET status = 'void' WHERE points = 30");
	assert.equal(points.balance(mia), 12);
	assert.equal(points.greeting(mia), "You have 12 points.");
});

test("a voucher costs 100 points", () => {
	const { points } = cafe();
	const mia = points.join("Mia");
	points.collect(mia, 120);
	points.redeem(mia, "LUNCH-7");
	assert.equal(points.balance(mia), 20);
	assert.throws(() => points.redeem(mia, "LUNCH-8"), /not enough points/);
});

test("the office sorts the members", () => {
	const { points } = cafe();
	for (const name of ["Mia", "Ali", "Zoe"]) points.join(name);
	assert.deepEqual(points.members("oldest"), ["Mia", "Ali", "Zoe"]);
	assert.deepEqual(points.members("newest"), ["Zoe", "Ali", "Mia"]);
});
