import assert from "node:assert/strict";
import { test } from "node:test";
import { invoiceLine } from "./invoice.ts";

test("an invoice line shows the amount in minor units", () => {
	assert.equal(invoiceLine("Hosting", 12.5, "EUR"), "Hosting: 1250 EUR");
	assert.equal(invoiceLine("Domain", 1500, "JPY"), "Domain: 1500 JPY");
});
