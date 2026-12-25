export interface OrderLine {
	sku: string;
	pieces: number;
}

type Quantity = number & { readonly __brand: "Quantity" };

/** The only place that makes a Quantity. */
export function toQuantity(value: number): Quantity {
	if (!Number.isInteger(value) || value < 1 || value > 500) {
		const shown = typeof value === "string" ? JSON.stringify(value) : String(value);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return value as Quantity;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: Quantity): OrderLine[] {
	return [...lines, { sku, pieces: quantity }];
}

export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", toQuantity(20)), "SOIL-1", toQuantity(5));
}

export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, toQuantity(typedIn));
}
