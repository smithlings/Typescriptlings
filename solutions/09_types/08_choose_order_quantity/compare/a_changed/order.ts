export interface OrderLine {
	sku: string;
	pieces: number;
}

/** Every function that takes a quantity has to call this first. */
function checkQuantity(quantity: number): void {
	if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500) {
		const shown = typeof quantity === "string" ? JSON.stringify(quantity) : String(quantity);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	checkQuantity(quantity);
	return [...lines, { sku, pieces: quantity }];
}

export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
}

export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, typedIn);
}

/** The gift sets of the spring sale. */
export function giftSet(name: "balcony" | "herbs" | "pond"): OrderLine[] {
	switch (name) {
		case "balcony":
			return addToOrder(addToOrder([], "IVY-3", 12), "SOIL-1", 4);
		case "herbs":
			return addToOrder(addToOrder([], "MINT-1", 6), "THYME-2", 6);
		case "pond":
			return addToOrder([], "LILY-9", 3);
	}
}

/** How many plants of each kind the shop has. */
export type Stock = ReadonlyMap<string, number>;

/** Takes the plants of one line out of the stock. */
export function reserve(stock: Stock, sku: string, quantity: number): Stock {
	checkQuantity(quantity);
	return new Map(stock).set(sku, (stock.get(sku) ?? 0) - quantity);
}

export function reserveFromPage(stock: Stock, sku: string, typedIn: number): Stock {
	return reserve(stock, sku, typedIn);
}
