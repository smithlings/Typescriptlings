import assert from "node:assert/strict";
import { test } from "node:test";
import { flourSlip } from "./code.ts";

test("hundreds of sacks add up to the exact tenth", () => {
	assert.notEqual(0.1 + 0.2, 0.3);
	assert.equal(flourSlip([0.1, 0.2]), "0.3 kg of flour");
	for (let tenths = 1; tenths < 1000; tenths++) {
		const exact = (tenths * 400) / 10;
		assert.equal(flourSlip(new Array(400).fill(tenths / 10)), `${exact.toFixed(1)} kg of flour`);
	}
	assert.equal(flourSlip([]), "0.0 kg of flour");
});
