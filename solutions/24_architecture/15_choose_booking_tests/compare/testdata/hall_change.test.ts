import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { book } from "./hall.ts";
import { type Booking, SqliteStore } from "./store.ts";
import { testStore } from "./testing.ts";

const day = "2026-07-14";
const ada: Booking = { court: 1, day, from: 9, to: 11, member: "Ada" };

test("a free court can be booked", () => {
	const store = testStore();
	assert.equal(book(store, ada), "booked");
	assert.deepEqual(store.onCourt(1, day), [ada]);
});

test("the hall is open from 8 to 22", () => {
	const store = testStore();
	assert.equal(book(store, { ...ada, from: 7, to: 8 }), "closed");
	assert.equal(book(store, { ...ada, from: 21, to: 23 }), "closed");
	assert.deepEqual(store.onCourt(1, day), [], "a refused booking was stored");
	assert.equal(book(store, { ...ada, from: 8, to: 9 }), "booked");
	assert.equal(book(store, { ...ada, from: 21, to: 22 }), "booked");
});

test("nobody plays longer than two hours at a time", () => {
	assert.equal(book(testStore(), { ...ada, from: 9, to: 12 }), "too long");
});

test("a member has at most two bookings on one day", () => {
	const store = testStore();
	assert.equal(book(store, ada), "booked");
	assert.equal(book(store, { ...ada, court: 2, from: 14, to: 15 }), "booked");
	assert.equal(book(store, { ...ada, court: 3, from: 18, to: 19 }), "too many");
	assert.equal(book(store, { ...ada, day: "2026-07-15" }), "booked", "the next day counts for itself");
	assert.equal(book(store, { ...ada, court: 3, member: "Ben" }), "booked", "Ben has no booking yet");
});

test("two bookings on one court never overlap", () => {
	const store = testStore();
	book(store, ada);
	for (const [from, to] of [
		[8, 10],
		[9, 10],
		[9, 11],
		[10, 12],
	] as const) {
		assert.equal(book(store, { ...ada, from, to, member: "Ben" }), "taken", `Ada plays from 9 to 11, and Ben wants ${from} to ${to}`);
	}
	assert.equal(book(store, { ...ada, court: 2, member: "Ben" }), "booked", "court 2 is free");
	assert.equal(book(store, { ...ada, day: "2026-07-15", member: "Ben" }), "booked", "the court is free the next day");
});

test("the next player begins when the last one ends", () => {
	const store = testStore();
	book(store, ada);
	assert.equal(book(store, { ...ada, from: 11, to: 12, member: "Ben" }), "booked");
	assert.equal(book(store, { ...ada, from: 8, to: 9, member: "Cleo" }), "booked");
});

test("a store refuses a booking that overlaps, and a third one on a day", () => {
	const store = testStore();
	assert.equal(store.add(ada), "booked");
	assert.equal(store.add({ ...ada, from: 10, to: 12, member: "Ben" }), "taken");
	assert.deepEqual(store.onCourt(1, day), [ada]);
	assert.equal(store.add({ ...ada, court: 2 }), "booked");
	assert.equal(store.add({ ...ada, court: 3 }), "too many");
	assert.deepEqual(store.onCourt(3, day), []);
});

test("every test begins with an empty hall", () => {
	const [one, two] = [testStore(), testStore()];
	book(one, ada);
	assert.deepEqual(two.onCourt(1, day), [], "a booking in one store turned up in another");
	assert.deepEqual(two.ofMember("Ada", day), []);
});

test("the store of the website finds what it has stored", () => {
	const store = new SqliteStore(new DatabaseSync(":memory:"));
	const ben = { ...ada, court: 2, member: "Ben" };
	store.add(ada);
	store.add(ben);
	assert.deepEqual(store.onCourt(2, day), [ben]);
	assert.deepEqual(store.ofMember("Ada", day), [ada]);
	assert.deepEqual(store.onCourt(1, "2026-07-15"), []);
});
