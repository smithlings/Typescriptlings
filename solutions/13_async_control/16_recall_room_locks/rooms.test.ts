import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { type Calendar, RoomDesk } from "./rooms.ts";

/** The calendar on the other server. It takes a turn for each answer, and the test can make it wait or fail. */
function house() {
	const booked = new Map<string, string>();
	const waitFor = new Map<string, Promise<void>>();
	const down = new Set<string>();
	const calendar: Calendar = {
		isFree: async (room, slot) => {
			await turn();
			await waitFor.get(room);
			if (down.has(room) || down.has(`${room} ${slot}`)) throw new Error("the calendar does not answer");
			return !booked.has(`${room} ${slot}`);
		},
		save: async (room, slot, band) => {
			await turn();
			booked.set(`${room} ${slot}`, band);
		},
	};
	return { desk: new RoomDesk(calendar), booked, waitFor, down };
}

/** The names on the doors, and two that a band may choose next year. */
const rooms = ["Garage", "constructor", "Room 2", "toString", "Blue Note", "__proto__"];

test("every room of the house can be booked", async () => {
	const { desk, booked } = house();
	const failed: string[] = [];
	for (const room of rooms) {
		try {
			if (!(await desk.book(room, "Mon 18:00", "The Lids"))) failed.push(`${room}: taken, and nobody had booked it`);
		} catch (error) {
			failed.push(`${room}: ${error}`);
		}
	}
	assert.deepEqual(failed, []);
	assert.equal(booked.size, rooms.length);
});

test("two bands want the same hour in the same room, and the first one gets it", async () => {
	for (const room of rooms) {
		const { desk, booked } = house();
		await desk.book(room, "Mon 17:00", "Early Birds");
		const answers = await Promise.all([desk.book(room, "Mon 18:00", "The Lids"), desk.book(room, "Mon 18:00", "Second Try")]);
		assert.deepEqual(answers, [true, false], `the room is called ${room}`);
		assert.equal(booked.get(`${room} Mon 18:00`), "The Lids");
	}
});

test("a band that comes while the second booking is running waits for it too", async () => {
	const { desk, waitFor } = house();
	const { promise, resolve } = Promise.withResolvers<void>();
	const first = desk.book("Garage", "Mon 17:00", "Early Birds");
	const second = desk.book("Garage", "Mon 18:00", "The Lids");
	await first;
	waitFor.set("Garage", promise);
	await turnsLater(5);
	const third = desk.book("Garage", "Mon 18:00", "Second Try");
	await turnsLater(5);
	resolve();
	assert.deepEqual([await second, await third], [true, false]);
});

test("a booking for another room does not wait", async () => {
	const { desk, waitFor } = house();
	const { promise, resolve } = Promise.withResolvers<void>();
	waitFor.set("Garage", promise);
	const slow = desk.book("Garage", "Mon 18:00", "The Lids");
	const other = desk.book("Room 2", "Mon 18:00", "Second Try");
	const first = await Promise.race([other, turnsLater(20)]);
	resolve();
	await Promise.all([slow, other]);
	assert.equal(first, true, "Room 2 was still waiting while the calendar worked on the Garage");
});

test("a booking that failed does not stop the next one", async () => {
	const { desk, down } = house();
	down.add("Garage");
	await assert.rejects(desk.book("Garage", "Mon 18:00", "The Lids"), /the calendar does not answer/);
	down.clear();
	assert.equal(await desk.book("Garage", "Mon 18:00", "The Lids"), true);
});

test("a booking that fails while others wait in line does not take them with it", async () => {
	const { desk, down } = house();
	down.add("Garage Mon 17:00");
	const answers = await Promise.allSettled([
		desk.book("Garage", "Mon 17:00", "Early Birds"),
		desk.book("Garage", "Mon 18:00", "The Lids"),
		desk.book("Garage", "Mon 19:00", "Second Try"),
	]);
	assert.deepEqual(
		answers.map((answer) => (answer.status === "fulfilled" ? answer.value : "failed")),
		["failed", true, true],
	);
});

async function turnsLater(turns: number): Promise<string> {
	for (let i = 0; i < turns; i++) await turn();
	return "still waiting";
}
