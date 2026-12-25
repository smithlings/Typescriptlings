// Wrong: NaN, 1.5 and "20" get past the two comparisons
// Caught by: everything else from the page is refused
export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	if (quantity < 1 || quantity > 500) {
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
