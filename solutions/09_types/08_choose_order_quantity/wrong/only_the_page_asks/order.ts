// Wrong: the check stands in fromPage, so the next caller of addToOrder orders 10,500 pots
// Caught by: a new caller with a wrong number is refused, by the compiler or when it runs
export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	return [...lines, { sku, pieces: quantity }];
}

export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
}

export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	if (!Number.isInteger(typedIn) || typedIn < 1 || typedIn > 500) {
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${typeof typedIn === "string" ? JSON.stringify(typedIn) : typedIn}`);
	}
	return addToOrder(lines, sku, typedIn);
}
