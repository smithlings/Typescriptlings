// Sound: a helper counts in trays of 12. One and a half trays are 18 pieces, which is a fine line, and `newLine` checks the rest
/** A number that newLine has checked. Nothing else makes one. */
type Quantity = number & { readonly __brand: "Quantity" };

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

/** Soil comes in trays of 12. */
export const trays = (sku: string, count: number): OrderLine => newLine(sku, count * 12);
