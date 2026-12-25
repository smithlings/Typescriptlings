// Wrong: refuses negative quantities, which lets 0, 1.5 and NaN through
// Caught by: a quantity that makes no sense is refused and changes nothing
function checkWhole(quantity: number, least: number): void {
	if (quantity < 0) {
		throw new RangeError(`quantity is ${quantity}, want a whole number of at least ${least}`);
	}
}

export class Inventory {
	readonly #stock = new Map<string, number>();

	/** An inventory that starts with the levels somebody counted. */
	static fromCount(levels: ReadonlyMap<string, number>): Inventory {
		const inventory = new Inventory();
		for (const [sku, level] of levels) {
			checkWhole(level, 0);
			inventory.#stock.set(sku, level);
		}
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
