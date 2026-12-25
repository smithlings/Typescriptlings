import assert from "node:assert/strict";
import { test } from "node:test";
import { lastDayToReturn, setting } from "./code.ts";

test("a number in quotes goes through, and the day is a long text", () => {
	assert.equal(lastDayToReturn('{"returnDays":30}', 100), 130);
	assert.equal(lastDayToReturn('{"returnDays":"30"}', 100), "10030");
	assert.throws(() => setting("{}", "returnDays"), /returnDays/);
});
