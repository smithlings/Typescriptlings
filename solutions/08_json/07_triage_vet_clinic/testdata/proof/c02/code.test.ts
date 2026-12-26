import assert from "node:assert/strict";
import { test } from "node:test";
import { chipOnCard } from "./code.ts";

test("15 digits survive, also the largest ones", () => {
	for (const chip of ["276098106234517", "100000000000000", "999999999999999"]) {
		assert.equal(chipOnCard(`{"chip": ${chip}}`), chip);
	}
});

test("18 digits do not", () => {
	assert.notEqual(chipOnCard('{"chip": 276098106234517123}'), "276098106234517123");
});
