import assert from "node:assert/strict";
import { test } from "node:test";
import { longest } from "./longest.ts";

test("the longest string is returned", () => {
	assert.equal(longest(["ok", "timeout", "eof"]), "timeout");
});

test("anything with a length works, and keeps its type", () => {
	const batch: number[] | undefined = longest([[1], [1, 2, 3], [1, 2]]);
	assert.deepEqual(batch, [1, 2, 3]);
});

test("an empty list has no longest item", () => {
	assert.equal(longest([]), undefined);
});
