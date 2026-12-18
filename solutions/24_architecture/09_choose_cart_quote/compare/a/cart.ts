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
	const discountCents = items >= 10 ? Math.floor(subtotalCents / 10) : 0;
	const shippingCents = subtotalCents - discountCents < 5000 ? 495 : 0;
	return { status: 200, body: { subtotalCents, discountCents, shippingCents, totalCents: subtotalCents - discountCents + shippingCents } };
}
