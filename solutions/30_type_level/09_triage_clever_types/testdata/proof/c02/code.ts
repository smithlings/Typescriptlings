type VisitorId = number & { readonly kind: "visitor" };

function visitorId(value: unknown): VisitorId {
	if (typeof value !== "number" || !Number.isInteger(value) || value < 1) throw new Error("no number of a visitor");
	return value as VisitorId;
}

const refunded: number[] = [];

function refund(visitor: VisitorId): void {
	refunded.push(visitor);
}

export { refund, refunded, visitorId };
