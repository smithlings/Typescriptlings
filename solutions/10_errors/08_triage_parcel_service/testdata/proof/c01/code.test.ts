import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { logLine } from "./code.ts";

test("the reason is not in the line", () => {
	assert.equal(logLine("P1", new Error("nobody at home")), '{"parcel":"P1","error":{}}');
});

test("a file error leaves its code and path, but no message", () => {
	try {
		readFileSync("no-such-file");
		assert.fail("the file exists");
	} catch (err) {
		const { error } = JSON.parse(logLine("P1", err));
		assert.deepEqual(Object.keys(error).sort(), ["code", "errno", "path", "syscall"]);
	}
});
