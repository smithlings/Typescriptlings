export interface Line {
	sku: string;
	unitCents: number;
	qty: number;
}

export interface Quote {
	subtotalCents: number;
	discountCents: number;
	shippingCents: number;
	totalCents: number;
}

export type Reply = { status: 200; body: Quote } | { status: 400; body: { error: string } };

/** Turns an untrusted body into cart lines, or undefined. */
export function parseCart(body: unknown): Line[] | undefined {
	const lines = typeof body === "object" && body !== null && "lines" in body ? body.lines : undefined;
	if (!Array.isArray(lines) || lines.length === 0) return undefined;
	const parsed: Line[] = [];
	for (const line of lines) {
		const { sku, unitCents, qty } = (line ?? {}) as Record<string, unknown>;
		if (typeof sku !== "string" || typeof unitCents !== "number" || typeof qty !== "number") return undefined;
		if (!Number.isInteger(unitCents) || !Number.isInteger(qty) || unitCents < 0 || qty < 1) return undefined;
		parsed.push({ sku, unitCents, qty });
	}
	return parsed;
}

/** The pricing rules, with no I/O and no request shapes. */
export function quote(lines: readonly Line[]): Quote {
	const subtotalCents = lines.reduce((sum, l) => sum + l.unitCents * l.qty, 0);
	const items = lines.reduce((sum, l) => sum + l.qty, 0);
	const discountCents = items >= 10 ? Math.floor(subtotalCents / 10) : 0;
	const shippingCents = subtotalCents - discountCents < 5000 ? 495 : 0;
	return { subtotalCents, discountCents, shippingCents, totalCents: subtotalCents - discountCents + shippingCents };
}

export function handleQuote(body: unknown): Reply {
	const lines = parseCart(body);
	if (lines === undefined) return { status: 400, body: { error: "lines must be a non-empty list of { sku, unitCents, qty }" } };
	return { status: 200, body: quote(lines) };
}

/** The total a quote for these lines would show, for the nightly re-pricing job. */
export function quoteTotal(lines: readonly Line[]): number {
	return quote(lines).totalCents;
}
