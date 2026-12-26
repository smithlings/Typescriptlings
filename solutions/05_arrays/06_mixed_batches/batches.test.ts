import assert from "node:assert/strict";
import { test } from "node:test";
import { batches } from "./batches.ts";

test("ids are sorted as numbers and split into batches", () => {
	assert.deepEqual(batches(["10", "9", "2"], 2), [["2", "9"], ["10"]]);
});

test("the caller's ids keep their order", () => {
	const ids = ["3", "1"];
	batches(ids, 5);
	assert.deepEqual(ids, ["3", "1"], "the caller's ids were reordered");
});

test("a batch size below 1 is refused", () => {
	assert.throws(() => batches(["1"], 0), RangeError);
});
