// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { dayReport } from "../report.ts";

const r = (s: string, day: string, at: string): string => dayReport(`${at} ${s} diesel 50.00`, [{ station: s, day, litres: 50 }])[0] ?? "";
test("probe: Porto on a night in January (fixed_offsets)", () => assert.match(r("porto", "2027-01-14", "2027-01-14T23:30:00Z"), / 0\.0$/));
test("probe: the Sunday on which the clocks go forward", () => {
	assert.match(r("berlin-ost", "2027-03-28", "2027-03-27T23:30:00Z"), / 0\.0$/);
	assert.match(r("berlin-ost", "2027-03-28", "2027-03-28T21:30:00Z"), / 0\.0$/);
	assert.match(r("berlin-ost", "2027-03-29", "2027-03-28T22:30:00Z"), / 0\.0$/);
});
