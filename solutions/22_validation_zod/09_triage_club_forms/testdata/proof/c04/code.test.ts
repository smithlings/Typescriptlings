import assert from "node:assert/strict";
import { test } from "node:test";
import { answer } from "./code.ts";

test("no games won is refused", () => {
	assert.equal(answer(3), "Saved: 3 games won");
	assert.equal(answer(0), "Please enter a number from 0 to 20");
	assert.equal(answer("3"), "Please enter a number from 0 to 20");
});
