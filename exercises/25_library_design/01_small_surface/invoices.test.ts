import assert from "node:assert/strict";
import { test } from "node:test";
import * as invoices from "@acme/invoices";

const lines = [
	{ description: "Hosting", amount: "12.50", quantity: 2 },
	{ description: "Support", amount: "40", quantity: 1 },
];

test("the package computes and formats an invoice total", () => {
	assert.equal(invoices.invoiceTotal(lines), 6500);
	assert.equal(invoices.formatTotal(lines, "EUR"), "65.00 EUR");
});

test("the package root exports only the two documented functions", () => {
	assert.deepEqual(
		Object.keys(invoices).sort(),
		["formatTotal", "invoiceTotal"],
		"every extra name here is one callers can start to depend on, and one you can no longer change",
	);
});

test("internal modules cannot be imported by path", async () => {
	// A string variable, so the type checker does not reject the import first.
	const internal: string = "@acme/invoices/internal/money.ts";
	await assert.rejects(
		import(internal),
		{ code: "ERR_PACKAGE_PATH_NOT_EXPORTED" },
		"a caller could import @acme/invoices/internal/money.ts; want ERR_PACKAGE_PATH_NOT_EXPORTED",
	);
});
