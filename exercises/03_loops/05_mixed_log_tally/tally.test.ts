import assert from "node:assert/strict";
import { test } from "node:test";
import { tally } from "./tally.ts";

test("levels are counted in the order they first appear", () => {
	assert.deepEqual(tally(["INFO start", "WARN slow", "INFO done"]), [
		["INFO", 2],
		["WARN", 1],
	]);
});

test("blank lines are skipped", () => {
	assert.deepEqual(tally(["", "INFO a", " "]), [["INFO", 1]]);
});

test("nothing after FATAL is counted", () => {
	assert.deepEqual(tally(["INFO a", "FATAL disk full", "INFO b", "ERROR c"]), [
		["INFO", 1],
		["FATAL", 1],
	]);
});
