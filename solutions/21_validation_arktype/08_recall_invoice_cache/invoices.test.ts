import assert from "node:assert/strict";
import { test } from "node:test";
import { daysOverdue, fromCache, type Invoice, parseInvoice, toCache } from "./invoices.ts";

const NOW = Date.UTC(2026, 2, 11, 12);
const body = { id: "inv_1", amountCents: 12_000, dueAt: "2026-03-01T00:00:00.000Z" };

function fresh(): Invoice {
	const invoice = parseInvoice(body);
	assert.ok(invoice !== undefined, "the webhook body should parse");
	return invoice;
}

test("an invoice from the webhook is 10 days overdue", () => {
	assert.equal(daysOverdue(fresh(), NOW), 10);
});

test("the same invoice read back from the cache is still 10 days overdue", () => {
	const cached = fromCache(toCache(fresh()));
	assert.ok(
		cached.dueAt instanceof Date,
		`dueAt came back from the cache as ${typeof cached.dueAt} ${JSON.stringify(cached.dueAt)}, not a Date`,
	);
	assert.equal(daysOverdue(cached, NOW), 10);
	assert.deepEqual(cached, fresh());
});

test("an invoice not yet due is 0 days overdue", () => {
	assert.equal(daysOverdue(fromCache(toCache(fresh())), Date.UTC(2026, 1, 20)), 0);
});

test("a cache entry whose dueAt is not a date is refused when read", () => {
	assert.throws(() => fromCache('{"id":"inv_2","amountCents":100,"dueAt":"next week"}'), /dueAt/);
});
