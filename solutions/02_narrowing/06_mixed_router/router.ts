// A tiny router for a webhook endpoint. Events arrive as a discriminated
// union; some carry an optional retry count from the sender.
//
//	route({ type: "invoice.paid", invoiceId: "in_1" })  // "mark in_1 paid"
//
// TODO:
//  1. Narrow on the tag so each case uses its own fields (04).
//  2. Make the switch exhaustive with a never check (05).
//  3. Treat a retry count of 0 as a real value (02).
export type WebhookEvent =
	| { type: "invoice.paid"; invoiceId: string; attempt?: number }
	| { type: "invoice.failed"; invoiceId: string; reason: string; attempt?: number }
	| { type: "customer.deleted"; customerId: string };

export function route(event: WebhookEvent): string {
	switch (event.type) {
		case "invoice.paid":
			return `mark ${event.invoiceId} paid (attempt ${event.attempt ?? 1})`;
		case "invoice.failed":
			return `email about ${event.invoiceId}: ${event.reason} (attempt ${event.attempt ?? 1})`;
		case "customer.deleted":
			return `erase ${event.customerId}`;
		default: {
			const unhandled: never = event;
			throw new Error(`unhandled event ${JSON.stringify(unhandled)}`);
		}
	}
}
