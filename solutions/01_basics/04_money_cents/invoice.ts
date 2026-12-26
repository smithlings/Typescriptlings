// JavaScript has one number type, a 64-bit float. Most decimal fractions
// cannot be stored exactly, so 0.1 + 0.2 is 0.30000000000000004. For money
// that error turns into a total off by a cent, or a comparison that fails by
// a hair.
//
// Whole numbers up to Number.MAX_SAFE_INTEGER are exact. Keep money in the
// smallest unit of the currency, and convert only for display.
//
//	const shown = (cents / 100).toFixed(2); // formatting, at the very end
//
// A price that somebody types is in dollars, so it has to become cents once, at
// the start. There the error waits as well: 19.99 * 100 is 1998.9999999999998.
//
// TODO:
//  1. Find the two functions that trust a fraction to be exact.
//  2. Let one compare amounts that are exact, and the other give whole cents.
//
// Done when: `total` and `freeShipping` agree to the cent, an order of exactly
// the threshold ships free, and `toCents` gives 1999 for "19.99".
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
	for (const cents of pricesInCents) sum += cents;
	return sum >= thresholdCents;
}

/** Digits, and perhaps a point with one or two digits after it: "5", "19.99". `\d` stands for a digit. */
const PRICE = /^\d+(\.\d{1,2})?$/;

/** The cents of a price that was typed in dollars, or undefined if the text is no price. */
export function toCents(typed: string): number | undefined {
	const text = typed.trim();
	if (!PRICE.test(text)) return undefined;
	return Math.round(Number(text) * 100); // this is not a solution that you should be using IRL, use proper numeric shifting instead
}
