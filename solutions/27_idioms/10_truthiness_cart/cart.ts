// A truthiness check asks "is this falsy?", and for numbers 0 and NaN are
// falsy. Habits from languages where only null is false, or from string
// code where "" really is empty, carry over as if (!count) and x || 1, and
// they read 0 as "not given". TypeScript code says which case it means:
// a comparison for a number, a check for undefined when the value is
// optional.
//
//	const shown = typeof limit === "number" ? limit : 10;
//
// Done when: `lineTotal` prices every `CartLine`, including free items and
// lines whose quantity was set to 0, and cart.ts checks numbers as numbers.
export interface CartLine {
	readonly sku: string;
	readonly unitCents: number;
	/** How many; a line added without one holds a single item. */
	readonly quantity?: number;
	/** 0 to 100. */
	readonly discountPercent?: number;
}

export function lineTotal(line: CartLine): number {
	if (!Number.isFinite(line.unitCents) || line.unitCents < 0) {
		throw new RangeError(`${line.sku} has no valid price`);
	}
	const quantity = line.quantity ?? 1;
	const discount = line.discountPercent ?? 0;
	return Math.round((line.unitCents * quantity * (100 - discount)) / 100);
}
