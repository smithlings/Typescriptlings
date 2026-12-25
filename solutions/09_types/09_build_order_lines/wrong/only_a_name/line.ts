// Wrong: Quantity is a second name for number, so every number still fits
// Caught by: a line that nobody checked does not compile
/** A number that newLine has checked. Nothing else makes one. */
type Quantity = number;

export interface OrderLine {
	sku: string;
	readonly pieces: Quantity;
}

export function newLine(sku: string, pieces: unknown): OrderLine {
	if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
		const shown = typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return { sku, pieces: pieces as Quantity };
}
