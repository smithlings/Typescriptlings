// Wrong: adds the dispute but keeps the default that hides the next new event
// Caught by: an event type the schema does not know gets no line
import { z } from "zod";

export const PaymentEvent = z.discriminatedUnion("type", [
	z.object({ type: z.literal("succeeded"), amountCents: z.int().positive() }),
	z.object({ type: z.literal("refunded"), amountCents: z.int().positive() }),
	z.object({ type: z.literal("disputed"), amountCents: z.int().positive(), reason: z.string().min(1) }),
]);
export type PaymentEvent = z.infer<typeof PaymentEvent>;

function money(cents: number): string {
	return (cents / 100).toFixed(2);
}

export function describe(event: PaymentEvent): string {
	switch (event.type) {
		case "succeeded":
			return `Payment of ${money(event.amountCents)} received`;
		case "refunded":
			return `Payment of ${money(event.amountCents)} refunded`;
		case "disputed":
			return `Payment of ${money(event.amountCents)} disputed: ${event.reason}`;
		default:
			return "Payment updated";
	}
}
