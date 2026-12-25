// Wrong: the message for the text "20" says "got 20", which is a fine quantity
// Caught by: the error says which value was wrong
export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500) {
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${quantity}`);
	}
	return [...lines, { sku, pieces: quantity }];
}

export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
}

export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, typedIn);
}
