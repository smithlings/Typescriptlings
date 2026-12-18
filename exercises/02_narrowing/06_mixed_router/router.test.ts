import assert from "node:assert/strict";
import { test } from "node:test";
import { route } from "./router.ts";

test("each event type is routed with its own fields", () => {
	assert.equal(route({ type: "invoice.paid", invoiceId: "in_1" }), "mark in_1 paid (attempt 1)");
	assert.equal(
		route({ type: "invoice.failed", invoiceId: "in_2", reason: "card declined", attempt: 3 }),
		"email about in_2: card declined (attempt 3)",
	);
	assert.equal(route({ type: "customer.deleted", customerId: "cus_9" }), "erase cus_9");
});

test("an attempt of 0 is reported as 0", () => {
	assert.equal(
		route({ type: "invoice.paid", invoiceId: "in_3", attempt: 0 }),
		"mark in_3 paid (attempt 0)",
		"an attempt of 0 was replaced by the default",
	);
});
