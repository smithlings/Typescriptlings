import assert from "node:assert/strict";
import { test } from "node:test";
import { labelFor } from "./code.ts";

test("fields that are left out get the standard value", () => {
	assert.deepEqual(labelFor({ letters: 16 }), { widthMm: 40, letters: 16 });
});

test("a field that is there and undefined wipes it out", () => {
	assert.equal(labelFor({ widthMm: undefined, letters: 16 }).widthMm, undefined);
});
