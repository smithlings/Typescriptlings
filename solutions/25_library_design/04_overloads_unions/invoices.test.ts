import assert from "node:assert/strict";
import { test } from "node:test";
import { findInvoices, formatAmount, type Invoice } from "./invoices.ts";

test("an amount is formatted whether it came as cents or from a form", () => {
	assert.equal(formatAmount(2500, "EUR"), "25.00 EUR");
	assert.equal(formatAmount("25.5", "EUR"), "25.50 EUR");
});

test("an amount whose source is only known at runtime is formatted", () => {
	const fields = new Map<string, number | string>([["amount", "12.30"]]);
	const amount: number | string = fields.get("amount") ?? 0;
	assert.equal(formatAmount(amount, "EUR"), "12.30 EUR");
});

test("one id gives one invoice, used without narrowing a list away", () => {
	const invoice = findInvoices("in_1");
	assert.equal(invoice?.cents, 2500);
	assert.equal(findInvoices("in_404"), undefined);
});

test("a list of ids gives a list of the invoices found", () => {
	const found: Invoice[] = findInvoices(["in_1", "in_404", "in_2"]);
	assert.deepEqual(
		found.map((invoice) => invoice.id),
		["in_1", "in_2"],
	);
});
