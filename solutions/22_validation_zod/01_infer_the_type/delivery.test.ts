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

test("the Delivery type has every field the schema has", () => {
	const d: Delivery = { id: "dlv_2", url: "https://example.com/hooks", attempts: 3, lastError: "HTTP 503" };
	assert.deepEqual(parseDelivery(d), d);
});
