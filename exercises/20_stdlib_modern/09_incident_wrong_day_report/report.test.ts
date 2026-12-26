import assert from "node:assert/strict";
import { test } from "node:test";
import { dayReport, type TankReading } from "./report.ts";

/** Lines for the file of the pumps, from "2026-06-30T22:00:41Z 52.10" and so on. */
const file = (station: string, ...sales: string[]): string => sales.map((sale) => sale.replace(" ", ` ${station} diesel `)).join("\n");

const reading = (station: string, day: string, litres: number): TankReading => ({ station, day, litres });

test("the night of the queue: 30 June and 1 July both match the tanks", () => {
	const pumps = file(
		"berlin-nord",
		"2026-06-30T10:00:00Z 40.00",
		"2026-06-30T21:59:59Z 12.00",
		"2026-06-30T22:00:00Z 52.10",
		"2026-07-01T10:00:00Z 30.00",
	);
	assert.deepEqual(dayReport(pumps, [reading("berlin-nord", "2026-06-30", 52), reading("berlin-nord", "2026-07-01", 82.1)]), [
		"Berlin Nord 2026-06-30: pumps 52.0, tanks 52.0, 0.0",
		"Berlin Nord 2026-07-01: pumps 82.1, tanks 82.1, 0.0",
	]);
});

test("a night in January matches the tanks too", () => {
	const pumps = file("berlin-ost", "2027-01-14T22:30:00Z 25.00", "2027-01-14T23:00:00Z 60.00");
	assert.deepEqual(dayReport(pumps, [reading("berlin-ost", "2027-01-14", 25), reading("berlin-ost", "2027-01-15", 60)]), [
		"Berlin Ost 2027-01-14: pumps 25.0, tanks 25.0, 0.0",
		"Berlin Ost 2027-01-15: pumps 60.0, tanks 60.0, 0.0",
	]);
});

test("the Sunday on which the clocks go back matches the tanks", () => {
	const pumps = file("berlin-ost", "2026-10-24T22:30:00Z 10.00", "2026-10-25T22:30:00Z 20.00", "2026-10-25T23:30:00Z 40.00");
	assert.deepEqual(dayReport(pumps, [reading("berlin-ost", "2026-10-25", 30), reading("berlin-ost", "2026-10-26", 40)]), [
		"Berlin Ost 2026-10-25: pumps 30.0, tanks 30.0, 0.0",
		"Berlin Ost 2026-10-26: pumps 40.0, tanks 40.0, 0.0",
	]);
});

test("Porto at night in August matches the tanks", () => {
	const pumps = file("porto", "2026-08-05T22:30:00Z 35.00", "2026-08-05T23:30:00Z 45.00");
	assert.deepEqual(dayReport(pumps, [reading("porto", "2026-08-05", 35), reading("porto", "2026-08-06", 45)]), [
		"Porto 2026-08-05: pumps 35.0, tanks 35.0, 0.0",
		"Porto 2026-08-06: pumps 45.0, tanks 45.0, 0.0",
	]);
});

test("Porto at night in January matches the tanks", () => {
	const pumps = file("porto", "2027-01-14T23:30:00Z 35.00", "2027-01-15T00:30:00Z 45.00");
	assert.deepEqual(dayReport(pumps, [reading("porto", "2027-01-14", 35), reading("porto", "2027-01-15", 45)]), [
		"Porto 2027-01-14: pumps 35.0, tanks 35.0, 0.0",
		"Porto 2027-01-15: pumps 45.0, tanks 45.0, 0.0",
	]);
});

test("the Sunday on which the clocks go forward matches the tanks", () => {
	const pumps = file("berlin-ost", "2027-03-27T23:30:00Z 10.00", "2027-03-28T21:30:00Z 20.00", "2027-03-28T22:30:00Z 40.00");
	assert.deepEqual(dayReport(pumps, [reading("berlin-ost", "2027-03-28", 30), reading("berlin-ost", "2027-03-29", 40)]), [
		"Berlin Ost 2027-03-28: pumps 30.0, tanks 30.0, 0.0",
		"Berlin Ost 2027-03-29: pumps 40.0, tanks 40.0, 0.0",
	]);
});

test("a sale at an unknown station does not vanish", () => {
	const pumps = file("leipzig", "2026-06-30T10:00:00Z 40.00");
	assert.throws(() => dayReport(pumps, [reading("dresden", "2026-06-30", 1000)]), Error, "nobody hears about the 40 litres in Leipzig");
});

test("a real difference still says CHECK, and a small one does not", () => {
	const pumps = file("dresden", "2026-06-30T10:00:00Z 990.00", "2026-07-01T10:00:00Z 997.00");
	const days = ["2026-06-30", "2026-07-01", "2026-07-02"];
	assert.deepEqual(
		dayReport(
			pumps,
			days.map((day) => reading("dresden", day, 1000)),
		),
		[
			"Dresden 2026-06-30: pumps 990.0, tanks 1000.0, -10.0 CHECK",
			"Dresden 2026-07-01: pumps 997.0, tanks 1000.0, -3.0",
			"Dresden 2026-07-02: pumps 0.0, tanks 1000.0, -1000.0 CHECK",
		],
	);
});
