// I AM NOT DONE

// const binds a name once; let allows reassignment. Default to const: when you
// read a const you know its value was set on that line and never changes,
// which is one less thing to track while reading.
//
// const does not freeze the value: a const array can still be pushed to. It
// only stops the name being pointed at something else.
//
//	let attempts = 0;
//	attempts += 1;
//
// TODO:
//  1. Read the compile error and fix the one declaration it names.
//  2. Leave every other name as it is.
//
// Done when: `subtotal` adds price times quantity for every line, and an
// empty cart costs 0.
export interface Line {
	readonly sku: string;
	readonly cents: number;
	readonly quantity: number;
}

export function subtotal(lines: readonly Line[]): number {
	const total = 0;
	for (const line of lines) {
		total += line.cents * line.quantity;
	}
	return total;
}
