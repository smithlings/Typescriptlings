import assert from "node:assert/strict";
import { test } from "node:test";
import { slowest, type TestResult } from "./report.ts";

const run: TestResult[] = [
	{ name: "parses a header", durationMs: 9 },
	{ name: "uploads a file", durationMs: 100 },
	{ name: "retries a webhook", durationMs: 12 },
	{ name: "formats a date", durationMs: 3 },
];

test("the two slowest tests are listed, slowest first", () => {
	const got = slowest(run, 2);
	assert.deepEqual(got, ["uploads a file", "retries a webhook"], `durations 9, 100, 12 and 3 ms gave ${JSON.stringify(got)}`);
});

test("the single slowest test", () => {
	assert.deepEqual(slowest(run, 1), ["uploads a file"]);
});

test("durations of one, two and three digits are compared by size", () => {
	const got = slowest(
		[
			{ name: "a", durationMs: 1000 },
			{ name: "b", durationMs: 95 },
			{ name: "c", durationMs: 90 },
			{ name: "d", durationMs: 200 },
		],
		2,
	);
	assert.deepEqual(got, ["a", "d"], `1000, 95, 90 and 200 ms gave ${JSON.stringify(got)}; 1000 and 200 are the two largest`);
});

test("asking for more tests than ran lists them all", () => {
	assert.deepEqual(slowest(run, 10), ["uploads a file", "retries a webhook", "parses a header", "formats a date"]);
});
