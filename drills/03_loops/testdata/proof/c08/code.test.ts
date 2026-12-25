import assert from "node:assert/strict";
import { test } from "node:test";
import { agrees } from "./code.ts";

test("whole cents: the sum is exact", () => {
	assert.equal(agrees([{ id: "a", amount: 10 }, { id: "b", amount: 20 }], 30), true);
});

test("euros: a correct day is reported as wrong", () => {
	assert.equal(agrees([{ id: "a", amount: 0.1 }, { id: "b", amount: 0.2 }], 0.3), false);
});
