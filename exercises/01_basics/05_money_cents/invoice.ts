// I AM NOT DONE

// JavaScript has one number type, a 64-bit float. Most decimal fractions
// cannot be stored exactly, so 0.1 + 0.2 is 0.30000000000000004. For money
// that error shows up as a total that is off by a cent.
//
// Store money as whole cents (or the smallest unit of the currency) and
// format it only for display. Integers up to Number.MAX_SAFE_INTEGER are
// exact.
//
//	const cents = Math.round(dollars * 100); // once, at the edge
//
// TODO:
//  1. Make total add whole cents, then format the result with
//     formatCents.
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
	let dollars = 0;
	for (const cents of pricesInCents) dollars += cents / 100;
	return dollars >= thresholdCents / 100;
}
