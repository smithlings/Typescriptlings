// Wrong: any event type it does not know erases a customer
// Caught by: the router throws for an event type it does not know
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
		default:
			return `erase ${event.customerId}`;
	}
}
