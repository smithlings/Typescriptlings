// Wrong: copies what goes out and keeps the caller's map
// Caught by: the count and the inventory made from it do not change each other
function checkWhole(quantity: number, least: number): void {
	if (!Number.isInteger(quantity) || quantity < least) {
		throw new RangeError(`quantity is ${quantity}, want a whole number of at least ${least}`);
	}
}

export class Inventory {
	#stock = new Map<string, number>();

	/** An inventory that starts with the levels somebody counted. */
	static fromCount(levels: Map<string, number>): Inventory {
		const inventory = new Inventory();
		for (const level of levels.values()) checkWhole(level, 0);
		inventory.#stock = levels;
		return inventory;
	}

	receive(sku: string, quantity: number): void {
		checkWhole(quantity, 1);
		this.#stock.set(sku, (this.#stock.get(sku) ?? 0) + quantity);
	}

	ship(sku: string, quantity: number): void {
		checkWhole(quantity, 1);
		const have = this.#stock.get(sku) ?? 0;
		if (quantity > have) throw new RangeError(`only ${have} of ${sku} in stock`);
		this.#stock.set(sku, have - quantity);
	}

	snapshot(): Map<string, number> {
		return new Map(this.#stock);
	}
}
