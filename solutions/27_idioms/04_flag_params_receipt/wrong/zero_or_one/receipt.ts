// Wrong: the same two flags, typed 0 | 1
// Caught by: source: no boolean flag parameters
export interface Item {
	readonly name: string;
	readonly cents: number;
}

function formatPrice(cents: number, currency: 0 | 1, wholeUnits: 0 | 1): string {
	const amount = wholeUnits ? String(Math.round(cents / 100)) : (cents / 100).toFixed(2);
	return currency ? `EUR ${amount}` : amount;
}

/** "coffee 2.50": exact amount, no currency code. */
export function receiptLine(item: Item): string {
	return `${item.name} ${formatPrice(item.cents, 0, 0)}`;
}

/** "Total EUR 7.40": exact amount with the currency code. */
export function totalLine(cents: number): string {
	return `Total ${formatPrice(cents, 1, 0)}`;
}

/** "About EUR 7": rounded to whole euros, with the currency code. */
export function estimateLine(cents: number): string {
	return `About ${formatPrice(cents, 1, 1)}`;
}
