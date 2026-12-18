// I AM NOT DONE

// Java habits: every job gets a class, every field gets a getX and a setX,
// and callers build an object, feed it, then ask it for the answer. In
// TypeScript a job that keeps nothing between calls is a function, and data
// is a plain object with readonly fields. A class earns its place when it
// owns state that must outlive one call, such as a connection pool.
//
//	export const area = (r: Rect): number => r.width * r.height;
//
// Done when: `invoiceTotal` returns the sum of unit price times quantity
// over its `Line` list, and invoice.ts reads like TypeScript, not Java.
export interface Line {
	readonly description: string;
	readonly unitCents: number;
	readonly quantity: number;
}

class InvoiceCalculator {
	private lines: Line[] = [];

	getLines(): Line[] {
		return this.lines;
	}

	setLines(lines: Line[]): void {
		this.lines = lines;
	}

	addLine(line: Line): void {
		this.getLines().push(line);
	}

	getTotal(): number {
		let total = 0;
		for (const line of this.getLines()) total += line.unitCents * line.quantity;
		return total;
	}
}

const calculator = new InvoiceCalculator();

export function invoiceTotal(lines: readonly Line[]): number {
	for (const line of lines) calculator.addLine(line);
	return calculator.getTotal();
}
