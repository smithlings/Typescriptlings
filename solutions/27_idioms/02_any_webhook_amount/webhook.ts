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
function field(value: unknown, key: string): unknown {
	if (typeof value !== "object" || value === null || !(key in value)) {
		throw new TypeError(`webhook body has no ${key}`);
	}
	return (value as Record<string, unknown>)[key];
}

function cents(value: unknown, key: string): number {
	const n = field(value, key);
	if (typeof n !== "number" || !Number.isInteger(n)) {
		throw new TypeError(`${key} must be a whole number of cents, got ${JSON.stringify(n)}`);
	}
	return n;
}

/** Parse a payment webhook and return what the customer was charged, in cents. */
export function chargeCents(body: string): number {
	const data = field(JSON.parse(body), "data");
	return cents(data, "amount_cents") + cents(data, "fee_cents");
}
