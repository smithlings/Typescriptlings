// Wrong: turns 10,500 into 500, so the customer gets plants that nobody ordered
// Caught by: everything else from the page is refused
export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	return [...lines, { sku, pieces: Math.min(500, Math.max(1, Math.round(quantity))) }];
}

export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
}

export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, typedIn);
}
