// I AM NOT DONE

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
// TODO:
//  1. Find the function that does its arithmetic in fractions.
//  2. Make it compare amounts that are exact.
//
// Done when: `total` and `freeShipping` agree to the cent, and an order of
// exactly the threshold ships free.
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
