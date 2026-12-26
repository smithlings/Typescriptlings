// I AM NOT DONE

// Stock levels per SKU. Counts change only through methods that keep them
// from going negative, and the class never shares its state: callers get
// copies, and what they pass in stays theirs.
//
// TODO:
//  1. Follow every Map that enters or leaves the class (03, and 05_arrays).
//  2. Let no method, and no factory, accept a quantity that makes no sense (04).
//
// Done when: nobody outside `Inventory` can change its stock, and:
//  - It adds on receive, and throws a RangeError for shipping more than it has.
//  - Changing a snapshot, or the map given to fromCount, changes no stock.
//  - receive and ship throw a RangeError for anything but a whole number above 0.
//  - fromCount does so for anything but a whole number of at least 0.
export class Inventory {
	#stock = new Map<string, number>();

	/** An inventory that starts with the levels somebody counted. */
	static fromCount(levels: Map<string, number>): Inventory {
		const inventory = new Inventory();
		inventory.#stock = levels;
		return inventory;
	}

	receive(sku: string, quantity: number): void {
		this.#stock.set(sku, (this.#stock.get(sku) ?? 0) + quantity);
	}

	ship(sku: string, quantity: number): void {
		const have = this.#stock.get(sku) ?? 0;
		if (quantity > have) throw new RangeError(`only ${have} of ${sku} in stock`);
		this.#stock.set(sku, have - quantity);
	}

	snapshot(): Map<string, number> {
		return this.#stock;
	}
}
