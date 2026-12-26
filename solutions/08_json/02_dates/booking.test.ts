import assert from "node:assert/strict";
import { test } from "node:test";
import { fromJSON } from "./booking.ts";

test("a booking survives a round trip with a real Date", () => {
	const original = { room: "Orion", startsAt: new Date("2026-03-01T09:00:00Z") };
	const back = fromJSON(JSON.stringify(original));
	assert.ok(back.startsAt instanceof Date, `startsAt came back as a ${typeof back.startsAt}, though Booking says Date`);
	assert.equal(back.startsAt.getTime(), original.startsAt.getTime());
});

test("an invalid date is refused", () => {
	assert.throws(() => fromJSON('{"room":"Orion","startsAt":"next tuesday"}'), /invalid startsAt/);
});
