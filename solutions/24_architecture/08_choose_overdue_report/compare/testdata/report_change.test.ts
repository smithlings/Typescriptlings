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

test("the largest amounts come first, and a total line ends the report", () => {
	const invoices = [
		invoice("inv_1", "Acme", 12_000, 12),
		invoice("inv_2", "Globex", 4_550, 3),
		invoice("inv_3", "Initech", 17_450, 1),
		invoice("inv_4", "Umbrella", 99_900, 30, true),
	];
	assert.deepEqual(overdueLines(invoices, NOW), [
		"inv_3 Initech 174.50 (1 days late)",
		"inv_1 Acme 120.00 (12 days late)",
		"inv_2 Globex 45.50 (3 days late)",
		"total 340.00 over 3 invoices",
	]);
});

test("a week with nothing overdue still has its total line", () => {
	assert.deepEqual(overdueLines([invoice("inv_5", "Hooli", 500, -1)], NOW), ["total 0.00 over 0 invoices"]);
});
