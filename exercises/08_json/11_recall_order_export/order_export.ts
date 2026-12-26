// I AM NOT DONE

// An order export arrives as JSON text from the shop's admin API. summarize
// checks its shape at the boundary and returns what the finance report
// needs: the order id, how many lines it has, and the total in cents.
//
// Most exports work. Some real orders make it throw. An idea from an earlier
// chapter is wrong in this code.
//
// Done when: `summarize` returns an `OrderSummary` for every well-formed
// export, and throws an "order export" error for any other shape.
export interface OrderSummary {
	orderId: string;
	lineCount: number;
	totalCents: number;
}

function isLine(value: unknown): value is { sku: string; cents: number } {
	return (
		typeof value === "object" &&
		value !== null &&
		"sku" in value &&
		typeof value.sku === "string" &&
		"cents" in value &&
		Number.isInteger(value.cents)
	);
}

export function summarize(text: string): OrderSummary {
	const data: unknown = JSON.parse(text);
	if (typeof data !== "object" || data === null || !("orderId" in data) || typeof data.orderId !== "string") {
		throw new Error("order export: expected an object with a string orderId");
	}
	if (!("lines" in data) || !Array.isArray(data.lines) || !data.lines.every(isLine)) {
		throw new Error("order export: expected lines with a sku and whole cents");
	}
	const lines: { sku: string; cents: number }[] = data.lines;
	const totalCents = lines.map((l) => l.cents).reduce((sum, cents) => sum + cents);
	return { orderId: data.orderId, lineCount: lines.length, totalCents };
}
