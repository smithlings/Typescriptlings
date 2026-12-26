// A boolean parameter is a flag: the function does one of two things, and
// the call site says which with a bare true or false. Two flags in a row,
// f(x, false, true), cannot be read without opening f, and swapping them
// still compiles. TypeScript code names its choices at the call site, with
// an options object whose keys say what each value means.
//
//	resize(image, { width: 640, keepAspect: true });
//
// Done when: `receiptLine`, `totalLine` and `estimateLine` print what their
// comments say, and receipt.ts has no boolean flag parameters.
export interface Item {
	readonly name: string;
	readonly cents: number;
}

interface PriceFormat {
	/** Prefix the amount with the currency code. */
	readonly currency: boolean;
	/** Round to whole euros instead of showing cents. */
	readonly wholeUnits: boolean;
}

function formatPrice(cents: number, { currency, wholeUnits }: PriceFormat): string {
	const amount = wholeUnits ? String(Math.round(cents / 100)) : (cents / 100).toFixed(2);
	return currency ? `EUR ${amount}` : amount;
}

/** "coffee 2.50": exact amount, no currency code. */
export function receiptLine(item: Item): string {
	return `${item.name} ${formatPrice(item.cents, { currency: false, wholeUnits: false })}`;
}

/** "Total EUR 7.40": exact amount with the currency code. */
export function totalLine(cents: number): string {
	return `Total ${formatPrice(cents, { currency: true, wholeUnits: false })}`;
}

/** "About EUR 7": rounded to whole euros, with the currency code. */
export function estimateLine(cents: number): string {
	return `About ${formatPrice(cents, { currency: true, wholeUnits: true })}`;
}
