import assert from "node:assert/strict";
import { test } from "node:test";
import { pluck } from "./pluck.ts";

const invoices = [
	{ id: "in_1", totalCents: 1200 },
	{ id: "in_2", totalCents: 800 },
];

test("pluck takes one field from each row", () => {
	const totals: number[] = pluck(invoices, "totalCents");
	assert.deepEqual(totals, [1200, 800]);
});

test("a field that does not exist does not compile", () => {
	// @ts-expect-error: "total" is not a field of the invoices
	pluck(invoices, "total");
});
