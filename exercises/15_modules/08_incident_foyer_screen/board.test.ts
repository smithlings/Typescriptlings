import assert from "node:assert/strict";
import { mock, test } from "node:test";

process.env.TZ = "UTC";

// Like the server: it starts on Friday afternoon, and then it runs.
const HOUR = 3_600_000;
mock.timers.enable({ apis: ["Date", "setTimeout", "setInterval"], now: new Date("2026-03-06T15:02:11Z") });
const { board, sell } = await import("./board.ts");

function clockTo(time: string): void {
	const to = Date.parse(time);
	while (Date.now() < to) mock.timers.tick(Math.min(HOUR, to - Date.now()));
}

test("on the day of the start the screen is right", () => {
	assert.deepEqual(board(), ["Films on 2026-03-06", "17:00 The Lighthouse, 80 seats left", "20:15 Night Train, 120 seats left"]);
	sell(2, 100);
	sell(4, 30);
	assert.equal(board()[2], "20:15 Night Train, 20 seats left");
});

test("the day changes at midnight in Berlin", () => {
	clockTo("2026-03-06T22:59:59Z");
	assert.equal(board()[0], "Films on 2026-03-06", "in Berlin it is one second before midnight");
	clockTo("2026-03-06T23:00:01Z");
	assert.equal(board()[0], "Films on 2026-03-07", "in Berlin it is one second after midnight, and somebody looks at the screen");
});

test("on Saturday the screen has the films of Saturday, and the seats sold on Friday stay sold", () => {
	clockTo("2026-03-07T09:00:00Z");
	assert.deepEqual(board(), ["Films on 2026-03-07", "14:30 Snow Fox, 120 seats left", "20:15 Night Train, 90 seats left"]);
	sell(5, 80);
	assert.throws(() => sell(5, 1), /showing 5/);
});

test("on Sunday and Monday too, without a new start", () => {
	clockTo("2026-03-08T09:00:00Z");
	assert.deepEqual(board(), ["Films on 2026-03-08", "11:00 Snow Fox, 0 seats left"]);
	clockTo("2026-03-09T09:00:00Z");
	assert.deepEqual(board(), ["Films on 2026-03-09", "20:15 Harbour, 80 seats left"]);
});

test("a day without films", () => {
	clockTo("2026-03-11T09:00:00Z");
	assert.deepEqual(board(), ["Films on 2026-03-11", "We are closed today"]);
});

test("three weeks later there is summer time, and midnight in Berlin is an hour earlier", () => {
	clockTo("2026-03-29T21:59:59Z");
	assert.equal(board()[0], "Films on 2026-03-29", "in Berlin it is one second before midnight");
	clockTo("2026-03-29T22:00:01Z");
	assert.equal(board()[0], "Films on 2026-03-30", "in Berlin it is one second after midnight");
});
