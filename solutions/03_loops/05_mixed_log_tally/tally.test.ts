import assert from "node:assert/strict";
import { test } from "node:test";
import { tally } from "./tally.ts";

test("levels are counted in the order they first appear", () => {
	assert.deepEqual(tally([["INFO start", "WARN slow", "INFO done"]]), [
		["INFO", 2, "1:3"],
		["WARN", 1, "1:2"],
	]);
});

test("a level is counted across files", () => {
	assert.deepEqual(tally([["INFO a", "WARN b"], [], ["INFO c"]]), [
		["INFO", 2, "3:1"],
		["WARN", 1, "1:2"],
	]);
});

test("blank lines are skipped, and still count as lines", () => {
	assert.deepEqual(tally([["", "INFO a", " ", "INFO b"]]), [["INFO", 2, "1:4"]]);
});

test("a line that comes twice has two places", () => {
	assert.deepEqual(tally([["WARN slow", "INFO ok", "WARN slow"]]), [
		["WARN", 2, "1:3"],
		["INFO", 1, "1:2"],
	]);
	assert.deepEqual(tally([["WARN slow"], ["WARN slow"]]), [["WARN", 2, "2:1"]]);
});

test("an indented line has no level", () => {
	assert.deepEqual(tally([["ERROR no such order", "  at find (orders.ts:7)", "INFO b"]]), [
		["ERROR", 1, "1:1"],
		["INFO", 1, "1:3"],
	]);
});

test("the word FATAL in a message is not a crash", () => {
	assert.deepEqual(tally([["INFO no FATAL errors", "WARN slow"]]), [
		["INFO", 1, "1:1"],
		["WARN", 1, "1:2"],
	]);
});

test("a line that comes again after FATAL does not change the last place", () => {
	assert.deepEqual(
		tally([["INFO a", "FATAL disk full", "INFO a"]]),
		[
			["INFO", 1, "1:1"],
			["FATAL", 1, "1:2"],
		],
		'the second "INFO a" comes after the crash, so the last INFO that counts is on line 1',
	);
});

test("nothing after FATAL is counted, in this file or the next", () => {
	assert.deepEqual(tally([["INFO a", "FATAL disk full", "INFO b"], ["ERROR c"]]), [
		["INFO", 1, "1:1"],
		["FATAL", 1, "1:2"],
	]);
});
