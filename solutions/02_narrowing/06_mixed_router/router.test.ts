import assert from "node:assert/strict";
import { test } from "node:test";
import { compilesWith } from "../../../runner/grade.ts";
import { route, type WebhookEvent } from "./router.ts";

test("each event type is routed with its own fields", () => {
	assert.equal(route({ type: "invoice.paid", invoiceId: "in_1" }), "mark in_1 paid (attempt 1)");
	assert.equal(
		route({ type: "invoice.failed", invoiceId: "in_2", reason: "card declined", attempt: 3 }),
		"email about in_2: card declined (attempt 3)",
	);
	assert.equal(route({ type: "customer.deleted", customerId: "cus_9" }), "erase cus_9");
});

test("a refund is routed as a refund", () => {
	assert.equal(route({ type: "invoice.refunded", invoiceId: "in_4", cents: 500 }), "return 500 cents for in_4");
});

test("the router throws for an event type it does not know", () => {
	const event = { type: "customer.created", customerId: "cus_9" } as unknown as WebhookEvent;
	let got: string;
	try {
		got = route(event);
	} catch {
		return;
	}
	assert.fail(`a customer.created event was not refused, and route returned "${got}"`);
});

test("an attempt of 0 is reported as 0", () => {
	assert.equal(
		route({ type: "invoice.paid", invoiceId: "in_3", attempt: 0 }),
		"mark in_3 paid (attempt 0)",
		"an attempt of 0 was replaced by the default",
	);
});

test("a type that is added to the union does not compile without a case", async () => {
	const added = 'export type WebhookEvent =\n\t| { type: "customer.created"; customerId: string }';
	const compiles = await compilesWith(import.meta.dirname, "router.ts", /export type WebhookEvent =/, added);
	assert.equal(compiles, false, "customer.created was added to WebhookEvent, and the compiler did not say that route has no case for it");
});
