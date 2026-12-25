import assert from "node:assert/strict";
import { test } from "node:test";
import { describe, PaymentEvent } from "./events.ts";

test("payments and refunds have their own lines", () => {
	assert.equal(describe(PaymentEvent.parse({ type: "succeeded", amountCents: 1200 })), "Payment of 12.00 received");
	assert.equal(describe(PaymentEvent.parse({ type: "refunded", amountCents: 450 })), "Payment of 4.50 refunded");
});

test("a dispute names its amount and reason", () => {
	assert.equal(
		describe(PaymentEvent.parse({ type: "disputed", amountCents: 1200, reason: "fraudulent" })),
		"Payment of 12.00 disputed: fraudulent",
		"a dispute got the generic line meant for unknown events",
	);
	assert.equal(
		describe(PaymentEvent.parse({ type: "disputed", amountCents: 99, reason: "duplicate" })),
		"Payment of 0.99 disputed: duplicate",
	);
});

test("an event type the schema does not know gets no line", () => {
	const event = { type: "expired", amountCents: 1200 } as unknown as PaymentEvent;
	let line: string | undefined;
	try {
		line = describe(event);
	} catch {
		line = undefined;
	}
	assert.equal(line, undefined, `an "expired" event was shown to the customer as "${line}"`);
});
