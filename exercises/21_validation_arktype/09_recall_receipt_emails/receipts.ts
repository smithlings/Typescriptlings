// I AM NOT DONE

// The shop sends a receipt by email for every order.paid event from the
// payment provider. webhook.ts takes the fields out of the provider's envelope,
// arktype checks them here, and the receipt goes to the customer on the event,
// opening with their name when the provider sent one.
//
// Support found two hundred receipts in the shop's own receipts inbox, each
// for a paid order whose customer never got one. The payment events behind
// them had no customer in them, and nothing was logged or refused.
//
// Done when: every receipt goes to the customer who paid:
//  - `parseOrderPaid` refuses an event with no customer email. It takes any
//    address a customer gave, also the shop's own, which staff order with.
//  - `receiptRecipient` gives the customer's email from an `OrderPaid`.
//  - `greeting` uses the customer's name, or "there" without one. An empty name
//    counts as no name, and that customer gets a receipt like any other.
import { type ArkErrors, type } from "arktype";
import { unpack } from "./webhook.ts";

const OrderPaid = type({
	orderId: "string > 0",
	totalCents: "number.integer >= 0",
	email: "string.email",
	name: "string > 0",
});
export type OrderPaid = typeof OrderPaid.infer;

export function parseOrderPaid(body: unknown): OrderPaid | ArkErrors {
	return OrderPaid(unpack(body));
}

export function receiptRecipient(event: OrderPaid): string {
	return event.email;
}

export function greeting(event: OrderPaid): string {
	return `Hi ${event.name},`;
}
