// Wrong: still compares fractions of a dollar, with a tolerance that a large order outgrows
// Caught by: a wholesale order of exactly the threshold ships free too
export function formatCents(cents: number): string {
	return `$${(cents / 100).toFixed(2)}`;
}

/** Adds prices given in cents and formats the sum. */
export function total(pricesInCents: readonly number[]): string {
	let sum = 0;
	for (const cents of pricesInCents) sum += cents;
	return formatCents(sum);
}

/** True when the order total, in cents, reaches the free shipping threshold. */
export function freeShipping(pricesInCents: readonly number[], thresholdCents: number): boolean {
	let sum = 0;
	for (const cents of pricesInCents) sum += cents / 100;
	return sum + 1e-9 >= thresholdCents / 100;
}

/** Digits, and perhaps a point with one or two digits after it: "5", "19.99". `\d` stands for a digit. */
const PRICE = /^\d+(\.\d{1,2})?$/;

/** The cents of a price that was typed in dollars, or undefined if the text is no price. */
export function toCents(typed: string): number | undefined {
	const text = typed.trim();
	if (!PRICE.test(text)) return undefined;
	return Math.round(Number(text) * 100);
}
