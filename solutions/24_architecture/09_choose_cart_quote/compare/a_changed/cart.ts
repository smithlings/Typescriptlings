export interface Line {
	sku: string;
	unitCents: number;
	qty: number;
}

type Quote = { subtotalCents: number; discountCents: number; shippingCents: number; totalCents: number };

export type Reply = { status: 200; body: Quote } | { status: 400; body: { error: string } };

function price(lines: readonly Line[]): Quote {
	let subtotalCents = 0;
	let items = 0;
	for (const line of lines) {
		subtotalCents += line.unitCents * line.qty;
		items += line.qty;
	}
	const discountCents = items >= 10 ? Math.floor(subtotalCents / 10) : 0;
	const shippingCents = subtotalCents - discountCents < 5000 ? 495 : 0;
	return { subtotalCents, discountCents, shippingCents, totalCents: subtotalCents - discountCents + shippingCents };
}

export function handleQuote(body: unknown): Reply {
	const lines = typeof body === "object" && body !== null && "lines" in body ? body.lines : undefined;
	if (!Array.isArray(lines) || lines.length === 0) return { status: 400, body: { error: "lines must be a non-empty list" } };
	const parsed: Line[] = [];
	for (const line of lines) {
		const { sku, unitCents, qty } = (line ?? {}) as Record<string, unknown>;
		if (
			typeof sku !== "string" ||
			typeof unitCents !== "number" ||
			typeof qty !== "number" ||
			!Number.isInteger(unitCents) ||
			!Number.isInteger(qty) ||
			unitCents < 0 ||
			qty < 1
		) {
			return { status: 400, body: { error: "each line needs a sku, a whole unitCents and a whole qty of 1 or more" } };
		}
		parsed.push({ sku, unitCents, qty });
	}
	return { status: 200, body: price(parsed) };
}

/** The total a quote for these lines would show, for the nightly re-pricing job. */
export function quoteTotal(lines: readonly Line[]): number {
	return price(lines).totalCents;
}
