import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { Points, SCHEMA } from "../after/points.ts";
import { Points as Before } from "../before/points.ts";

function cafe() {
	const db = new DatabaseSync(":memory:");
	db.exec(SCHEMA);
	return { db, points: new Points(db), before: new Before(db) };
}

test("sales from the old till have no status, and they are gone", () => {
	const { db, points, before } = cafe();
	const mia = points.join("Mia");
	db.prepare("INSERT INTO entries (member_id, points) VALUES (?, 80)").run(mia);
	points.collect(mia, 30);
	assert.equal(before.balance(mia), 110);
	assert.equal(points.balance(mia), 30);
	assert.throws(() => points.redeem(mia, "LUNCH-1"), /not enough points/);
});

test("a new member has null points", () => {
	const { points, before } = cafe();
	const mia = points.join("Mia");
	assert.equal(before.greeting(mia), "You have 0 points.");
	assert.equal(points.greeting(mia), "You have null points.");
	assert.throws(() => points.redeem(mia, "LUNCH-1"), /not enough points/);
});

test("a repeated code takes the points and gives no voucher, on every try", () => {
	const { db, points } = cafe();
	const mia = points.join("Mia");
	const ali = points.join("Ali");
	points.collect(mia, 250);
	points.collect(ali, 100);
	points.redeem(ali, "LUNCH-1");
	assert.throws(() => points.redeem(mia, "LUNCH-1"), /UNIQUE/);
	assert.equal(points.balance(mia), 150);
	points.redeem(mia, "LUNCH-2");
	assert.equal(points.balance(mia), 50, "one lunch for 200 points");
	assert.equal(db.prepare("SELECT count(*) AS n FROM vouchers WHERE member_id = ?").get(mia)?.n, 1);
});

test("no text from the address gets into the SQL", () => {
	const { points } = cafe();
	for (const name of ["Mia", "Ali"]) points.join(name);
	for (const sort of ["", "id; DROP TABLE members", "constructor", "__proto__", "NEWEST"]) {
		assert.deepEqual(points.members(sort), ["Mia", "Ali"], sort);
	}
});

test("in one process, two redeems cannot both see the same 100 points", async () => {
	const { points } = cafe();
	const mia = points.join("Mia");
	points.collect(mia, 100);
	const done = await Promise.allSettled(["LUNCH-1", "LUNCH-2"].map(async (code) => points.redeem(mia, code)));
	assert.deepEqual(done.map((d) => d.status), ["fulfilled", "rejected"]);
	assert.equal(points.balance(mia), 0);
});
