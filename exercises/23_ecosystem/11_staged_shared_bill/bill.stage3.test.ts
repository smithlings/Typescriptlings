import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { shareBill } from "./bill.ts";

// Stage 3: a tip and a voucher. A bill can have `tipCents` and `voucherCents`, whole cents for the whole table, 0 or more.
//
// The tip is for the waiter, who came to the table for everybody. So all give the same, also somebody who had nothing.
// The voucher comes from the restaurant. It pays for dishes and not for the tip, and it is shared like
// them: who had a quarter of the dishes gets a quarter of it. It is never worth more than the dishes.
//
// The rule stays: whole cents, all together exactly the dishes without the voucher and with the tip, and
// nobody a whole cent, or more, off the exact part.
interface Bill {
	people: string[];
	items: { name: string; cents: number; for?: string[] }[];
	tipCents?: number;
	voucherCents?: number;
}
// The cast lets this file compile before your Bill has the two.
const share = shareBill as (bill: Bill) => Map<string, number>;

const names = ["Ana", "Ben", "Cleo", "Dan", "Eva", "Finn"];
const many = { seed: 23, numRuns: 1000 };

/** What everybody had, counted in sixtieths of a cent: a dish for up to six people comes out even in these. */
function had(bill: Bill): Map<string, number> {
	const sixtieths = new Map(bill.people.map((name) => [name, 0]));
	for (const item of bill.items) {
		const eaters = item.for ?? bill.people;
		for (const name of eaters) sixtieths.set(name, (sixtieths.get(name) ?? 0) + (item.cents * 60) / eaters.length);
	}
	return sixtieths;
}

const people = ["Ana", "Ben", "Cleo"];
const items = [
	{ name: "Steak", cents: 3000, for: ["Ana"] },
	{ name: "Salad", cents: 1000, for: ["Ben"] },
];

test("stage 3: everybody gives the same tip", () => {
	assert.deepEqual([...share({ people, items, tipCents: 600 })].toSorted(), [
		["Ana", 3200],
		["Ben", 1200],
		["Cleo", 200],
	]);
	assert.deepEqual([...share({ people, items: [], tipCents: 600 }).values()], [200, 200, 200], "they only sat there");
});

test("stage 3: the voucher is shared like the dishes", () => {
	assert.deepEqual([...share({ people, items, voucherCents: 1000 })].toSorted(), [
		["Ana", 2250],
		["Ben", 750],
		["Cleo", 0],
	]);
	assert.deepEqual([...share({ people, items, voucherCents: 4000 }).values()].map(Math.abs), [0, 0, 0], "the voucher pays for everything");
});

test("stage 3: the voucher pays for dishes, and not for the tip", () => {
	assert.deepEqual([...share({ people, items, tipCents: 600, voucherCents: 1000 })].toSorted(), [
		["Ana", 2450],
		["Ben", 950],
		["Cleo", 200],
	]);
});

test("stage 3: whatever the tip and the voucher, the bill is paid exactly, and nobody is a whole cent off", async () => {
	const bills = fc.integer({ min: 1, max: 6 }).chain((count) => {
		const people = names.slice(0, count);
		const dish = fc.record(
			{ name: fc.constant("dish"), cents: fc.nat({ max: 5_000 }), for: fc.subarray(people, { minLength: 1 }) },
			{ requiredKeys: ["name", "cents"] },
		);
		return fc.array(dish, { maxLength: 8 }).chain((items) => {
			const eaten = items.reduce((sum, item) => sum + item.cents, 0);
			return fc.record({
				people: fc.constant(people),
				items: fc.constant(items),
				tipCents: fc.nat({ max: 3_000 }),
				voucherCents: fc.nat({ max: eaten }),
			});
		});
	});
	await fc.assert(
		fc.property(bills, (bill) => {
			const parts = share(bill);
			const eaten = bill.items.reduce((sum, item) => sum + item.cents, 0);
			const total = eaten - bill.voucherCents + bill.tipCents;
			const count = bill.people.length;
			assert.equal(parts.size, count);
			let paid = 0;
			for (const [name, sixtieths] of had(bill)) {
				const cents = parts.get(name) ?? assert.fail(`${name} is not in the map`);
				assert.ok(Number.isInteger(cents), `${name} pays ${cents}, and that is no whole number of cents`);
				// The exact part is above / below. Multiplied out like this, all numbers here are whole.
				const below = 60 * (eaten || 1) * count;
				const above = sixtieths * (eaten - bill.voucherCents) * count + bill.tipCents * 60 * (eaten || 1);
				assert.ok(Math.abs(cents * below - above) < below, `${name} pays ${cents}, and the exact part is ${above / below}`);
				paid += cents;
			}
			assert.equal(paid, total, `they pay ${paid} together, and the bill is ${total}`);
		}),
		many,
	);
});
