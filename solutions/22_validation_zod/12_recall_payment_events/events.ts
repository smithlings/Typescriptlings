// The billing service reads payment events from the provider's webhook,
// parses each with a zod discriminated union, and describe turns it into
// the line shown in the customer's activity feed. The provider added
// disputes last month, and the schema was updated to accept them.
//
// Customers with a disputed payment see "Payment updated" in their feed.
// An idea from an earlier chapter is wrong in this code.
//
// Done when: `describe` gives every `PaymentEvent` the schema accepts its
// own line: received, refunded, and for a dispute the amount and the
// reason ("Payment of 12.00 disputed: fraudulent"). An event of any other
// type gets no line.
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
		default: {
			const unhandled: never = event;
			throw new Error(`unhandled payment event ${JSON.stringify(unhandled)}`);
		}
	}
}
