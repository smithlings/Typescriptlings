import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyAverage } from "./code.ts";

const steps = (count: number): number => {
	let calls = 0;
	const readings = Array.from({ length: count }, (_, i) => ({
		get at() {
			calls++;
			return `2026-03-${String((i % 28) + 1).padStart(2, "0")}T00:00`;
		},
		litres: 2,
	}));
	assert.equal(dailyAverage(readings).get("2026-03-01"), 2);
	return calls;
};

test("one reading an hour: below 100 ms after a year", () => {
	assert.ok((steps(24 * 365) * 10) / 1000 < 100);
});

test("one every ten seconds: far above it", () => {
	// The work grows in step with the readings, so a tenth of a year is enough here.
	const tenth = 6 * 60 * 24 * 36.5;
	assert.equal(steps(tenth), tenth);
	assert.ok((tenth * 10 * 10) / 1000 > 30_000);
});
