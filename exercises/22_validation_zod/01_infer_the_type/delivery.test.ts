import assert from "node:assert/strict";
import { test } from "node:test";
import { type Delivery, parseDelivery } from "./delivery.ts";

test("a valid delivery is parsed", () => {
	const d = { id: "dlv_1", url: "https://example.com/hooks", attempts: 2 };
	assert.deepEqual(parseDelivery(d), d);
});

test("an invalid delivery is refused", () => {
	assert.equal(parseDelivery({ id: "dlv_1", url: "not a url", attempts: -1 }), undefined);
});

test("a delivery without attempts has made none", () => {
	const d = parseDelivery({ id: "dlv_3", url: "https://example.com/hooks" });
	assert.ok(d);
	// The schema has filled in the 0, so there is always a number to count on from.
	const next: number = d.attempts + 1;
	assert.equal(next, 1);
});

test("the Delivery type has every field the schema has", () => {
	const d: Delivery = { id: "dlv_2", url: "https://example.com/hooks", attempts: 3, lastError: "HTTP 503" };
	assert.deepEqual(parseDelivery(d), d);
});
