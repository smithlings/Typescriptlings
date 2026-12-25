import assert from "node:assert/strict";
import { test } from "node:test";
import { type } from "arktype";
import { greeting, type OrderPaid, parseOrderPaid, receiptRecipient } from "./receipts.ts";

function accepted(body: unknown): OrderPaid {
	const event = parseOrderPaid(body);
	if (event instanceof type.errors) assert.fail(`a valid event was refused: ${event.summary}`);
	return event;
}

/** Checks that the event is refused and returns the reason. */
function refused(what: string, body: unknown): string {
	const event = parseOrderPaid(body);
	if (event instanceof type.errors) return event.summary;
	return assert.fail(`${what} was accepted, and its receipt would go to ${receiptRecipient(event)}`);
}

const order = { id: "ord_1", total_cents: 2400 };

test("the receipt goes to the customer and greets them by name", () => {
	const event = accepted({ data: { order, customer: { email: "ada@example.com", name: "Ada" } } });
	assert.equal(event.orderId, "ord_1");
	assert.equal(event.totalCents, 2400);
	assert.equal(receiptRecipient(event), "ada@example.com");
	assert.equal(greeting(event), "Hi Ada,");
});

test("a customer without a name is greeted without one", () => {
	const event = accepted({ data: { order, customer: { email: "grace@example.com" } } });
	assert.equal(receiptRecipient(event), "grace@example.com");
	assert.equal(greeting(event), "Hi there,");

	const blank = accepted({ data: { order, customer: { email: "grace@example.com", name: "" } } });
	assert.equal(greeting(blank), "Hi there,", "an empty name counts as no name");
});

test("a colleague who orders with the shop's address gets a receipt", () => {
	const event = accepted({ data: { order, customer: { email: "receipts@shop.example", name: "Kim" } } });
	assert.equal(receiptRecipient(event), "receipts@shop.example");
});

test("an event with no customer is refused", () => {
	refused("an order.paid event with no customer", { data: { order } });
});

test("an event whose customer has no email is refused", () => {
	assert.match(refused("an event whose customer has no email", { data: { order, customer: { name: "Linus" } } }), /email/);
	refused("an event whose customer's email is null", { data: { order, customer: { email: null, name: "Linus" } } });
});
