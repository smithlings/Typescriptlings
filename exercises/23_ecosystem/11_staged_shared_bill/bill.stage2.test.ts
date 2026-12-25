import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { shareBill } from "./bill.ts";

// Stage 2: not everybody eats everything. An item can have `for`, a list of the people who had
// it, such as { name: "Wine", cents: 1900, for: ["Ana", "Ben"] }. They share it equally. The list
// has at least one name, only names from `people`, and none of them twice. An item without a list is still for everybody.
//
// What each person pays is the sum of these parts, and the rule stays: whole cents, all together exactly the
// bill, and nobody a whole cent, or more, off the exact sum. Somebody whose sum comes out even pays just that.
interface Bill {
	people: string[];
	items: { name: string; cents: number; for?: string[] }[];
}
// The cast lets this file compile before your Item has the list.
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

test("stage 2: everybody pays for what they had", () => {
	const parts = share({
		people: ["Ana", "Ben", "Cleo"],
		items: [
			{ name: "Pizza", cents: 1200 },
			{ name: "Wine", cents: 1900, for: ["Ana", "Ben"] },
		],
	});
	assert.deepEqual([...parts].toSorted(), [
		["Ana", 1350],
		["Ben", 1350],
		["Cleo", 400],
	]);
});

test("stage 2: a person who had nothing is in the map and pays nothing", () => {
	const parts = share({ people: ["Ana", "Ben", "Cleo"], items: [{ name: "Tea", cents: 301, for: ["Ben", "Cleo"] }] });
	assert.equal(parts.get("Ana"), 0);
	assert.deepEqual([...parts.values()].toSorted(), [0, 150, 151]);
});

test("stage 2: twelve small things cost nobody twelve cents more", () => {
	const items = Array.from({ length: 12 }, (_, i) => ({ name: `Tapa ${i + 1}`, cents: 400, for: ["Ana", "Ben", "Cleo"] }));
	const parts = share({ people: ["Ana", "Ben", "Cleo", "Dan"], items });
	assert.deepEqual([...parts].toSorted(), [
		["Ana", 1600],
		["Ben", 1600],
		["Cleo", 1600],
		["Dan", 0],
	]);
});

test("stage 2: the lists in the bill stay as they are", () => {
	const bill = { people: ["Cleo", "Ana", "Ben"], items: [{ name: "Wine", cents: 1900, for: ["Ben", "Cleo", "Ana"] }] };
	const before = structuredClone(bill);
	share(bill);
	assert.deepEqual(bill, before);
});

test("stage 2: whatever they had, the bill is paid exactly, and nobody is a whole cent off", async () => {
	const bills = fc.integer({ min: 1, max: 6 }).chain((count) => {
		const people = names.slice(0, count);
		const dish = fc.record(
			{ name: fc.constant("dish"), cents: fc.nat({ max: 5_000 }), for: fc.subarray(people, { minLength: 1 }) },
			{ requiredKeys: ["name", "cents"] },
		);
		return fc.record({ people: fc.constant(people), items: fc.array(dish, { maxLength: 8 }) });
	});
	await fc.assert(
		fc.property(bills, (bill) => {
			const parts = share(bill);
			const total = bill.items.reduce((sum, item) => sum + item.cents, 0);
			assert.equal(parts.size, bill.people.length);
			let paid = 0;
			for (const [name, sixtieths] of had(bill)) {
				const cents = parts.get(name) ?? assert.fail(`${name} is not in the map`);
				assert.ok(Number.isInteger(cents), `${name} pays ${cents}, and that is no whole number of cents`);
				assert.ok(Math.abs(cents * 60 - sixtieths) < 60, `${name} pays ${cents}, and the exact part is ${sixtieths / 60}`);
				paid += cents;
			}
			assert.equal(paid, total, `they pay ${paid} together, and the bill is ${total}`);
		}),
		many,
	);
});
