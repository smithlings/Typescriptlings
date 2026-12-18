import assert from "node:assert/strict";
import { test } from "node:test";
import { type Column, columns, toCsv } from "./csv.ts";

interface Invoice {
	id: string;
	customer: string;
	totalCents: number;
}

const invoices: Invoice[] = [
	{ id: "in_1", customer: "acme", totalCents: 1200 },
	{ id: "in_2", customer: "globex", totalCents: 800 },
];

test("the header names the fields in order", () => {
	const cols: Column<Invoice>[] = columns<Invoice, "id" | "totalCents">(["id", "totalCents"]);
	assert.equal(toCsv([], cols), "id,totalCents");
});

test("each cell holds its own field", () => {
	const cols = columns<Invoice, "id" | "customer" | "totalCents">(["id", "customer", "totalCents"]);
	const lines = toCsv(invoices, cols).split("\n");
	assert.equal(lines[1], "in_1,acme,1200", `the first invoice came out as "${lines[1]}"`);
	assert.equal(lines[2], "in_2,globex,800", `the second invoice came out as "${lines[2]}"`);
});

test("a field that is not on the row does not compile", () => {
	// @ts-expect-error: "total" is not a field of Invoice
	columns<Invoice, "total">(["total"]);
});
