import assert from "node:assert/strict";
import { test } from "node:test";
import { doseMl } from "./code.ts";

test("a comma loses the half kilo, and nobody notices", () => {
	assert.equal(doseMl("4.5", 2), 9);
	assert.equal(doseMl("4,5", 2), 8);
	assert.equal(doseMl("heavy", 2), undefined);
	assert.ok(Number.isNaN(Number("4,5")));
});
