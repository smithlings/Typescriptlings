import assert from "node:assert/strict";
import { test } from "node:test";
import { minutesUntilNextRing } from "./code.ts";

test("a 0 and a missing field give the same 10 minutes", () => {
	assert.equal(minutesUntilNextRing({ time: "06:30", snooze: 5 }), 5);
	assert.equal(minutesUntilNextRing({ time: "06:30" }), 10);
	assert.equal(minutesUntilNextRing({ time: "06:30", snooze: 0 }), 10);
});
