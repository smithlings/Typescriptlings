import assert from "node:assert/strict";
import { test } from "node:test";
import { checkMessage } from "./commitmsg.ts";

const bad = `${"x".repeat(80)}.\nno blank line\n${"x".repeat(101)}`;

test("problems carry their rule id", () => {
	assert.deepEqual(checkMessage(bad), [
		"subject-length: subject is 81 characters, max 72",
		"subject-period: subject ends with a period",
		"blank-line: second line must be blank",
		"body-length: line 3 is 101 characters, max 100",
	]);
});

test("rules can be switched off", () => {
	assert.deepEqual(checkMessage(bad, { off: ["subject-period", "body-length"] }), [
		"subject-length: subject is 81 characters, max 72",
		"blank-line: second line must be blank",
	]);
});
