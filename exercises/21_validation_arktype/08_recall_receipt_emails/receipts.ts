// I AM NOT DONE

// The shop sends a receipt by email for every order.paid event from the
// payment provider. The webhook body is checked with arktype, then the
// receipt goes to the customer on the event, opening with their name when
// the provider sent one.
//
// Support found two hundred receipts in the shop's own receipts inbox, each
// for a paid order whose customer never got one. The payment events behind
// them had no customer in them, and nothing was logged or refused.
//
// Done when: `parseOrderPaid` refuses an event with no customer email,
// `receiptRecipient` gives the customer's email for an `OrderPaid` it
// accepted, and `greeting` uses the customer's name when there is one.
import { type ArkErrors, type } from "arktype";

const SHOP_RECEIPTS = "receipts@shop.example";

const OrderPaid = type({
	orderId: "string > 0",
	totalCents: "number.integer >= 0",
	"customer?": { email: "string.email", "name?": "string > 0" },
});
export type OrderPaid = typeof OrderPaid.infer;

export function parseOrderPaid(body: unknown): OrderPaid | ArkErrors {
	return OrderPaid(body);
}

export function receiptRecipient(event: OrderPaid): string {
	return event.customer?.email ?? SHOP_RECEIPTS;
}

export function greeting(event: OrderPaid): string {
	return `Hi ${event.customer?.name ?? "there"},`;
}
