// A router for webhooks: when something happens, a payment service sends a
// request to the shop. The events are a discriminated union, and some carry a
// retry count. Refunds were added to the union last week, and nobody touched
// the switch. (`x as T` tells the compiler to take x for a T, without a check.)
//
//	route({ type: "invoice.paid", invoiceId: "in_1" }) // "mark in_1 paid (attempt 1)"
//
// TODO:
//  1. Make each case read only its own fields (04).
//  2. Make a forgotten event type a compile error (05).
//  3. Treat a retry count of 0 as a real value (02).
//
// Done when: `route` handles every `WebhookEvent` with its own fields:
//  - A refund gives "return 500 cents for in_4".
//  - It throws for a type it does not know, and a type that is added to the
//    union does not compile until it has a case.
//  - An attempt of 0 is reported as 0.
export type WebhookEvent =
	| { type: "invoice.paid"; invoiceId: string; attempt?: number }
	| { type: "invoice.failed"; invoiceId: string; reason: string; attempt?: number }
	| { type: "invoice.refunded"; invoiceId: string; cents: number }
	| { type: "customer.deleted"; customerId: string };

export function route(event: WebhookEvent): string {
	switch (event.type) {
		case "invoice.paid":
			return `mark ${event.invoiceId} paid (attempt ${event.attempt ?? 1})`;
		case "invoice.failed":
			return `email about ${event.invoiceId}: ${event.reason} (attempt ${event.attempt ?? 1})`;
		case "invoice.refunded":
			return `return ${event.cents} cents for ${event.invoiceId}`;
		case "customer.deleted":
			return `erase ${event.customerId}`;
		default: {
			const unhandled: never = event;
			throw new Error(`unhandled event ${JSON.stringify(unhandled)}`);
		}
	}
}
