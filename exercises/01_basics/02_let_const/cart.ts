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
// Neither needs a type written next to it. TypeScript sees the 0 and knows that
// attempts is a number.
//
// TODO:
//  1. Read the compile error. It points at the line that changes a name. Fix
//     the line that declares that name.
//  2. Leave every other name as it is.
//
// Done when: `subtotal` adds price times quantity for every line, and an
// empty cart costs 0.
/** The fields of an object. A `readonly` field cannot be given a new value. */
export interface Line {
	readonly sku: string;
	readonly cents: number;
	readonly quantity: number;
}

/** `Line[]` is an array of lines, and with `readonly` this function may not change it. */
export function subtotal(lines: readonly Line[]): number {
	const total = 0;
	for (const line of lines) {
		total += line.cents * line.quantity;
	}
	return total;
}
