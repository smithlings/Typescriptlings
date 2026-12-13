import assert from "node:assert/strict";
import { test } from "node:test";
import { readPreferences } from "./preferences.ts";

test("a full row is read as it is", () => {
	const row = { timezone: "Europe/Lisbon", digest: "daily", quietHours: { start: 22, end: 7 } };
	assert.deepEqual(readPreferences(row), row);
});

test("a row saved before timezone and digest existed gets their defaults", () => {
	assert.deepEqual(readPreferences({}), { timezone: "UTC", digest: "weekly" });
});

test("a row with an unknown digest is a bug and throws", () => {
	assert.throws(() => readPreferences({ digest: "hourly" }), /digest/);
});
