import assert from "node:assert/strict";
import { test } from "node:test";
import { nextOccurrence, renewsOn } from "./schedule.ts";

test("a daily stand-up stays at 09:00 across the spring clock change", () => {
	const saturday = Temporal.ZonedDateTime.from("2026-03-28T09:00[Europe/Berlin]");
	assert.equal(nextOccurrence(saturday).toString(), "2026-03-29T09:00:00+02:00[Europe/Berlin]", "that day is only 23 hours long");
});

test("an ordinary day moves forward by one day", () => {
	const monday = Temporal.ZonedDateTime.from("2026-06-01T09:00[America/New_York]");
	assert.equal(nextOccurrence(monday).toString(), "2026-06-02T09:00:00-04:00[America/New_York]");
});

test("renewals clamp to the end of a shorter month", () => {
	assert.equal(renewsOn(Temporal.PlainDate.from("2026-01-31"), 1).toString(), "2026-02-28", "Date would roll over to March 3");
	assert.equal(renewsOn(Temporal.PlainDate.from("2026-08-31"), 6).toString(), "2027-02-28");
	assert.equal(renewsOn(Temporal.PlainDate.from("2026-05-15"), 12).toString(), "2027-05-15");
});
