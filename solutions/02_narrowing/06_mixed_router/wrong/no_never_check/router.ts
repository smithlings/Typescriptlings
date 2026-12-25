// Wrong: throws for an unknown type, and the compiler says nothing when one is added
// Caught by: a type that is added to the union does not compile without a case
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
		default:
			throw new Error(`unhandled event ${JSON.stringify(event)}`);
	}
}
