/** Formats cents as dollars: 1250 -> "$12.50". */
export function formatMoney(cents: number): string {
	return `$${(cents / 100).toFixed(2)}`;
}

/** Parses "$12.50" or "12.50" into cents. */
export function parseMoney(text: string): number {
	return Math.round(Number(text.replace("$", "")) * 100);
}
