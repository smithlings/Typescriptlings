// When one function has many cases, list them in a table and loop over it.
// Each row becomes its own test, so a failure names the row:
//
//	const cases = [
//		{ input: "1h", ms: 3_600_000 },
//		{ input: "90s", ms: 90_000 },
//	];
//	for (const c of cases) {
//		test(`${c.input} is ${c.ms} ms`, () => assert.equal(parse(c.input), c.ms));
//	}
//
// Bugs live at edges: the smallest and largest allowed value, the exact
// limit, one under it and one over it. A row in the middle of a range proves
// little, which is why the one row below catches nothing.
// `assert.throws(() => parse("x"), RangeError)` checks a refusal.
//
// Done when: your tests of `shippingCents` pin the price on both sides of
// each step and the maximum, tell every `Zone` apart, and check that weights
// outside 1 to 30000 g are refused with a RangeError.
import assert from "node:assert/strict";
import { test } from "node:test";
import { shippingCents, type Zone } from "./shipping.ts";

const prices: { grams: number; zone: Zone; cents: number }[] = [
	{ grams: 1, zone: "domestic", cents: 495 },
	{ grams: 500, zone: "domestic", cents: 495 },
	{ grams: 1000, zone: "domestic", cents: 495 },
	{ grams: 1001, zone: "domestic", cents: 745 },
	{ grams: 1500, zone: "domestic", cents: 745 },
	{ grams: 1501, zone: "domestic", cents: 995 },
	{ grams: 1000, zone: "eu", cents: 995 },
	{ grams: 1001, zone: "eu", cents: 1245 },
	{ grams: 1000, zone: "world", cents: 1995 },
	{ grams: 1001, zone: "world", cents: 2245 },
	{ grams: 30_000, zone: "domestic", cents: 495 + 58 * 250 },
];

for (const c of prices) {
	test(`${c.grams} g to ${c.zone} costs ${c.cents} cents`, () => {
		assert.equal(shippingCents(c.grams, c.zone), c.cents);
	});
}

for (const grams of [0, -1, 30_001, 1.5, Number.NaN]) {
	test(`${grams} g is refused`, () => {
		assert.throws(() => shippingCents(grams, "domestic"), RangeError);
	});
}
