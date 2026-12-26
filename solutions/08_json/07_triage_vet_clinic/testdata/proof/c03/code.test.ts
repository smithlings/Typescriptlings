import assert from "node:assert/strict";
import { test } from "node:test";
import { reminderCount } from "./code.ts";

test("right for a row in today's shape", () => {
	assert.equal(reminderCount('{"language":"de","reminders":["vaccination"]}'), 1);
});

test("throws for a row from yesterday", () => {
	assert.throws(() => reminderCount('{"language":"de"}'), TypeError);
});
