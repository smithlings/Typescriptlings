// Wrong: casts the parsed body to the shape it hopes for
// Caught by: source: the parsed body is not given a type before it is checked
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
	const parsed = JSON.parse(body) as { data: { amount_cents: number; fee_cents: number } } | null;
	const data = parsed?.data;
	return cents(data, "amount_cents") + cents(data, "fee_cents");
}
