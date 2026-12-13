import assert from "node:assert/strict";
import { test } from "node:test";
import { fieldErrors } from "./booking.ts";

test("a valid booking has no errors", () => {
	assert.deepEqual(fieldErrors({ room: "Orion", startsAt: "2026-03-01T09:00:00Z", endsAt: "2026-03-01T10:00:00Z" }), {});
});

test("an end before the start is reported on endsAt", () => {
	assert.deepEqual(fieldErrors({ room: "Orion", startsAt: "2026-03-01T10:00:00Z", endsAt: "2026-03-01T09:00:00Z" }), {
		endsAt: ["End must be after start"],
	});
});
