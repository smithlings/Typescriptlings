// I AM NOT DONE

// POST /quote prices a cart before checkout. A cart is a list of lines
// (sku, unit price in cents, quantity). Ten or more items in total get 10%
// off the subtotal, rounded down to whole cents, and a discounted subtotal
// under 50.00 pays 4.95 shipping. This is a judging exercise: once it
// passes, the runner shows you two designs of this module and asks which
// you would rather change.
//
// A customer with exactly ten mugs in the cart was not given the discount.
//
// Done when: `handleQuote` answers 200 with subtotalCents, discountCents,
// shippingCents and totalCents for a valid cart, and a 400 `Reply` for a
// body that is not a non-empty list of lines with whole positive numbers.
export type Reply =
	| { status: 200; body: { subtotalCents: number; discountCents: number; shippingCents: number; totalCents: number } }
	| { status: 400; body: { error: string } };

export function handleQuote(body: unknown): Reply {
	const lines = typeof body === "object" && body !== null && "lines" in body ? body.lines : undefined;
	if (!Array.isArray(lines) || lines.length === 0) return { status: 400, body: { error: "lines must be a non-empty list" } };
	let subtotalCents = 0;
	let items = 0;
	for (const line of lines) {
		const { sku, unitCents, qty } = (line ?? {}) as Record<string, unknown>;
		if (
			typeof sku !== "string" ||
			!Number.isInteger(unitCents) ||
			!Number.isInteger(qty) ||
			(unitCents as number) < 0 ||
			(qty as number) < 1
		) {
			return { status: 400, body: { error: "each line needs a sku, a whole unitCents and a whole qty of 1 or more" } };
		}
		subtotalCents += (unitCents as number) * (qty as number);
		items += qty as number;
	}
	const discountCents = items > 10 ? Math.floor(subtotalCents / 10) : 0;
	const shippingCents = subtotalCents - discountCents < 5000 ? 495 : 0;
	return { status: 200, body: { subtotalCents, discountCents, shippingCents, totalCents: subtotalCents - discountCents + shippingCents } };
}
