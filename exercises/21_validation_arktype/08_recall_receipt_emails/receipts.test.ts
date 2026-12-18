import assert from "node:assert/strict";
import { test } from "node:test";
import { type } from "arktype";
import { greeting, type OrderPaid, parseOrderPaid, receiptRecipient } from "./receipts.ts";

function accepted(body: unknown): OrderPaid {
	const event = parseOrderPaid(body);
	if (event instanceof type.errors) assert.fail(`a valid event was refused: ${event.summary}`);
	return event;
}

test("the receipt goes to the customer and greets them by name", () => {
	const event = accepted({ orderId: "ord_1", totalCents: 2400, customer: { email: "ada@example.com", name: "Ada" } });
	assert.equal(receiptRecipient(event), "ada@example.com");
	assert.equal(greeting(event), "Hi Ada,");
});

test("a customer without a name is greeted without one", () => {
	const event = accepted({ orderId: "ord_2", totalCents: 900, customer: { email: "grace@example.com" } });
	assert.equal(receiptRecipient(event), "grace@example.com");
	assert.equal(greeting(event), "Hi there,");
});

test("an event with no customer is refused", () => {
	const event = parseOrderPaid({ orderId: "ord_3", totalCents: 1500 });
	assert.ok(
		event instanceof type.errors,
		`an order.paid event with no customer was accepted, and its receipt would go to ${
			event instanceof type.errors ? "" : receiptRecipient(event)
		}`,
	);
	assert.match(event.summary, /customer/);
});

test("an event whose customer has no email is refused", () => {
	const event = parseOrderPaid({ orderId: "ord_4", totalCents: 1500, customer: { name: "Linus" } });
	assert.ok(event instanceof type.errors, "an order.paid event whose customer has no email was accepted");
	assert.match(event.summary, /email/);
});
