import assert from "node:assert/strict";
import { test } from "node:test";
import { checkMessage } from "./commitmsg.ts";

const long = (n: number): string => "x".repeat(n);

test("a good message has no problems", () => {
	assert.deepEqual(checkMessage(`Add CSV export\n\n${long(100)}\nSecond body line.\n`), []);
	assert.deepEqual(checkMessage("Fix the invoice total\n"), []);
});

test("each broken rule is reported once, in order", () => {
	assert.deepEqual(checkMessage(`${long(80)}.\nno blank line\n${long(101)}`), [
		"subject is 81 characters, max 72",
		"subject ends with a period",
		"second line must be blank",
		"line 3 is 101 characters, max 100",
	]);
});
