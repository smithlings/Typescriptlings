// I AM NOT DONE

// `any` switches the type checker off for one value and for everything you
// reach through it: `body.data.amount` is `any` too, and so is whatever you
// add it to. The idiom for data from outside is `unknown`, then narrowing
// with typeof, `in` and Array.isArray until the shape is proven.
//
//	const v: unknown = JSON.parse(text);
//	if (typeof v === "object" && v !== null && "id" in v) { ... }
//
// Done when: `chargeCents` returns amount plus fee for a webhook body in
// which both are whole numbers, throws a TypeError for any other JSON, and
// webhook.ts has no way around the type checker.
/** Parse a payment webhook and return what the customer was charged, in cents. */
export function chargeCents(body: string): number {
	const event: any = JSON.parse(body);
	if (!event.data) throw new TypeError("webhook body has no data");
	return event.data.amount_cents + event.data.fee_cents;
}
