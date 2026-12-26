// Wrong: pieces can be written, and line.pieces++ makes 501 of 500 without newLine
// Caught by: a changed line does not compile either
/** A number that newLine has checked. Nothing else makes one. */
type Quantity = number & { readonly __brand: "Quantity" };

export interface OrderLine {
	sku: string;
	pieces: Quantity;
}

export function newLine(sku: string, pieces: unknown): OrderLine {
	if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
		const shown = typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return { sku, pieces: pieces as Quantity };
}
