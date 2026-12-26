import assert from "node:assert/strict";
import { test } from "node:test";
import { amount } from "./code.ts";

test("none today becomes the standard amount", () => {
	assert.equal(amount(null, 5), "5 ml");
	assert.equal(amount(2, 5), "2 ml");
	assert.equal(amount(0, 5), "5 ml");
});
