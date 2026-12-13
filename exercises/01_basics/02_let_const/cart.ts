// I AM NOT DONE

// const binds a name once; let allows reassignment. Default to const. When you
// read a const you know its value was set on that line and never changes,
// which is one less thing to track. Use let only for a value that must change,
// such as a running total.
//
// const does not freeze the value: a const array can still be pushed to. It
// only stops the name being pointed at something else.
//
// TODO:
//  1. Fix the declaration the compiler complains about, and leave the rest
//     as const.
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
