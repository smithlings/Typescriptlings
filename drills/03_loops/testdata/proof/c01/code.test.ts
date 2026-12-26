import assert from "node:assert/strict";
import { test } from "node:test";
import { totalWeight } from "./code.ts";

test("every weight the scale can write is read in full", () => {
	for (let kg = 1; kg <= 150; kg++) assert.equal(totalWeight([`${kg} kg`]), kg);
	assert.equal(totalWeight(["23 kg", "8 kg", "110 kg"]), 141);
});
