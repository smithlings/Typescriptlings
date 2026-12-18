// I AM NOT DONE

// Stock levels per SKU. Counts change only through methods that keep them
// from going negative, and the caller gets copies, never the internal state.
//
// TODO:
//  1. Check what a caller can do with what snapshot hands out.
//
// Done when: `Inventory` adds on receive, refuses to ship more than it has,
// and changing a snapshot does not change the stock.
export class Inventory {
	readonly #stock = new Map<string, number>();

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
