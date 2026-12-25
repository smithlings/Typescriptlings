import assert from "node:assert/strict";
import { test } from "node:test";
import { fieldErrors } from "./booking.ts";

const NINE = "2026-03-01T09:00:00Z";
const TEN = "2026-03-01T10:00:00Z";

test("a valid booking has no errors", () => {
	assert.deepEqual(fieldErrors({ room: "Orion", startsAt: NINE, endsAt: TEN, guests: ["ada", "bob"] }), {});
	const half = fieldErrors({ room: "Orion", startsAt: NINE, endsAt: "2026-03-01T09:00:00.500Z", guests: [] });
	assert.deepEqual(half, {}, "09:00:00.500Z is half a second after 09:00:00Z");
});

test("an end that is not after the start is reported on endsAt", () => {
	const want = { endsAt: ["End must be after start"] };
	assert.deepEqual(fieldErrors({ room: "Orion", startsAt: TEN, endsAt: NINE, guests: [] }), want);
	assert.deepEqual(fieldErrors({ room: "Orion", startsAt: TEN, endsAt: TEN, guests: [] }), want, "a booking of zero minutes");
});

test("each guest who is listed twice is reported by name", () => {
	const errors = fieldErrors({ room: "Orion", startsAt: NINE, endsAt: TEN, guests: ["ada", "bob", "cy", "bob", "ada", "ada"] });
	assert.deepEqual(Object.keys(errors), ["guests"], `got errors on ${JSON.stringify(Object.keys(errors))}`);
	assert.deepEqual(errors.guests?.toSorted(), ["ada is listed twice", "bob is listed twice"]);
});

test("a blank room, a wrong end and a double guest are reported together", () => {
	const errors = fieldErrors({ room: "", startsAt: TEN, endsAt: NINE, guests: ["ada", "ada"] });
	assert.deepEqual(Object.keys(errors).sort(), ["endsAt", "guests", "room"], "the user should see every problem at once");
	assert.deepEqual(errors.endsAt, ["End must be after start"]);
	assert.deepEqual(errors.guests, ["ada is listed twice"]);
});

test("a start that is not a date is reported on startsAt only", () => {
	const errors = fieldErrors({ room: "Orion", startsAt: "tomorrow", endsAt: TEN, guests: [] });
	assert.deepEqual(Object.keys(errors), ["startsAt"], "nobody can say whether 10:00 is after a start that is not a date");
});

test("an end that is not a date is not compared with the start", () => {
	const errors = fieldErrors({ room: "Orion", startsAt: NINE, endsAt: "tomorrow", guests: [] });
	assert.deepEqual(Object.keys(errors), ["endsAt"]);
	assert.ok(
		!errors.endsAt?.includes("End must be after start"),
		`"tomorrow" is not a date, and the user reads: ${errors.endsAt?.join(", ")}`,
	);
});
