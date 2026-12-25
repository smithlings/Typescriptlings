import assert from "node:assert/strict";
import { test } from "node:test";
import { calibrated } from "./code.ts";

test("the reading stays as it came in", () => {
	const reading = { station: "Hill", at: "2026-01-07T10:00Z", celsius: [4, 5] };
	assert.deepEqual(calibrated(reading, 1).celsius, [3, 4]);
	assert.deepEqual(reading.celsius, [4, 5]);
});
