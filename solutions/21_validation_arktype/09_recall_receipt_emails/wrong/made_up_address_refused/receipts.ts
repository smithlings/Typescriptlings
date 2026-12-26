// Wrong: keeps the made-up address and refuses it in the schema, along with real orders from the shop
// Caught by: a colleague who orders with the shop's address gets a receipt
import { type ArkErrors, type } from "arktype";
import { unpack } from "./webhook.ts";

const OrderPaid = type({
	orderId: "string > 0",
	totalCents: "number.integer >= 0",
	email: type("string.email").narrow((email, ctx) => email !== "receipts@shop.example" || ctx.mustBe("the customer's email")),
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
