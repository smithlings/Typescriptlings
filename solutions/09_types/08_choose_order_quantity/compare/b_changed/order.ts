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

/** The gift sets of the spring sale. */
export function giftSet(name: "balcony" | "herbs" | "pond"): OrderLine[] {
	switch (name) {
		case "balcony":
			return addToOrder(addToOrder([], "IVY-3", toQuantity(12)), "SOIL-1", toQuantity(4));
		case "herbs":
			return addToOrder(addToOrder([], "MINT-1", toQuantity(6)), "THYME-2", toQuantity(6));
		case "pond":
			return addToOrder([], "LILY-9", toQuantity(3));
	}
}

/** How many plants of each kind the shop has. */
export type Stock = ReadonlyMap<string, number>;

/** Takes the plants of one line out of the stock. */
export function reserve(stock: Stock, sku: string, quantity: Quantity): Stock {
	return new Map(stock).set(sku, (stock.get(sku) ?? 0) - quantity);
}

export function reserveFromPage(stock: Stock, sku: string, typedIn: number): Stock {
	return reserve(stock, sku, toQuantity(typedIn));
}
