import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { shareBill } from "./bill.ts";

const names = ["Ana", "Ben", "Cleo", "Dan", "Eva", "Finn", "Gus"];
/** Always the same bills, so that a failure stays the same until you change something. */
const many = { seed: 23, numRuns: 500 };

test("stage 1: 10.00 for three: one of them pays a cent more", () => {
	const parts = shareBill({ people: ["Ana", "Ben", "Cleo"], items: [{ name: "Pizza", cents: 1000 }] });
	assert.deepEqual([...parts.keys()].toSorted(), ["Ana", "Ben", "Cleo"]);
	assert.deepEqual([...parts.values()].toSorted(), [333, 333, 334]);
});

test("stage 1: a bill that comes out even is shared evenly", () => {
	const people = ["Ana", "Ben"];
	const items = [
		{ name: "Soup", cents: 550 },
		{ name: "Bread", cents: 350 },
	];
	assert.deepEqual([...shareBill({ people, items })].toSorted(), [
		["Ana", 450],
		["Ben", 450],
	]);
	assert.deepEqual([...shareBill({ people, items: [] })].toSorted(), [
		["Ana", 0],
		["Ben", 0],
	]);
});

test("stage 1: whatever the bill, it is paid exactly, and nobody is a whole cent off", async () => {
	const items = fc.array(fc.record({ name: fc.constant("dish"), cents: fc.nat({ max: 20_000 }) }), { maxLength: 6 });
	await fc.assert(
		fc.property(fc.integer({ min: 1, max: 7 }), items, (count, items) => {
			const people = names.slice(0, count);
			const total = items.reduce((sum, item) => sum + item.cents, 0);
			const parts = [...shareBill({ people, items }).values()];
			assert.ok(parts.every(Number.isInteger), `somebody pays a part of a cent: ${parts}`);
			assert.equal(
				parts.reduce((sum, cents) => sum + cents, 0),
				total,
				`${parts} is not ${total} together`,
			);
			for (const cents of parts)
				assert.ok(Math.abs(cents * count - total) < count, `${cents} of ${total} for ${count} people is a cent off or more`);
		}),
		many,
	);
});

test("stage 1: the bill that was handed in stays as it is", () => {
	const bill = { people: ["Cleo", "Ana", "Ben"], items: [{ name: "Pizza", cents: 1000 }] };
	const before = structuredClone(bill);
	shareBill(bill);
	assert.deepEqual(bill, before);
});
