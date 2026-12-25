// Sound: a helper counts in trays of 12. One and a half trays are 18 plants, which is a fine quantity, and `addToOrder` checks the rest
export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500) {
		const shown = typeof quantity === "string" ? JSON.stringify(quantity) : String(quantity);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return [...lines, { sku, pieces: quantity }];
}

export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
}

export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, typedIn);
}

/** Soil comes in trays of 12. */
export const trays = (count: number): number => count * 12;
