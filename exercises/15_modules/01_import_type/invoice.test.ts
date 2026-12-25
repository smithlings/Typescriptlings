import assert from "node:assert/strict";
import { test } from "node:test";
import { opened } from "./connections.ts";
import { invoiceLine } from "./invoice.ts";

test("an invoice line shows the amount in minor units", () => {
	assert.equal(invoiceLine("Hosting", 12.5, "EUR"), "Hosting: 1250 EUR");
	assert.equal(invoiceLine("Domain", 1500, "JPY"), "Domain: 1500 JPY");
});

test("a line with a rate also shows the converted amount", () => {
	assert.equal(invoiceLine("Hosting", 12.5, "EUR", { to: "USD", value: 1.1 }), "Hosting: 1250 EUR (about 13.75 USD)");
});

test("a program that prints invoices opens no connection", () => {
	assert.deepEqual(opened, [], "loading invoice.ts also ran feed.ts, which connected, although an invoice uses no value from it");
});

test("feed.ts still connects for the programs that load it", async () => {
	await import("./feed.ts");
	assert.deepEqual(opened, ["wss://rates.example.com"], "the rates team's programs rely on feed.ts connecting when it loads");
});
