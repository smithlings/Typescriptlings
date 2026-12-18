import assert from "node:assert/strict";
import { test } from "node:test";
import { type Invoice, overdueLines } from "./report.ts";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 5, 15, 12);

const invoice = (id: string, customer: string, amountCents: number, daysAgo: number, paid = false): Invoice => ({
	id,
	customer,
	amountCents,
	dueAt: NOW - daysAgo * DAY,
	paid,
});

test("unpaid invoices past due are listed, oldest first, with whole days late", () => {
	const invoices = [invoice("inv_2", "Globex", 4_550, 3), invoice("inv_1", "Acme", 12_000, 12.5)];
	assert.deepEqual(overdueLines(invoices, NOW), ["inv_1 Acme 120.00 (12 days late)", "inv_2 Globex 45.50 (3 days late)"]);
});

test("paid invoices are left out, however late they were", () => {
	const invoices = [invoice("inv_1", "Acme", 12_000, 12, true), invoice("inv_2", "Globex", 4_550, 3)];
	assert.deepEqual(overdueLines(invoices, NOW), ["inv_2 Globex 45.50 (3 days late)"], "a paid invoice is on the list of people to call");
});

test("invoices not yet due are left out, and an empty week is an empty report", () => {
	assert.deepEqual(overdueLines([invoice("inv_3", "Initech", 900, -2)], NOW), []);
	assert.deepEqual(overdueLines([], NOW), []);
});
