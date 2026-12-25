// Wrong: looks safe, and anybody can make a quantity with any number
// Caught by: a new caller with a wrong number is refused, by the compiler or when it runs
export interface OrderLine {
	sku: string;
	pieces: number;
}

/** Looks safe, and anybody can make one with any number. */
export class Quantity {
	readonly #checked = true;
	readonly value: number;
	constructor(value: number) {
		this.value = value;
	}
	static of(value: unknown): Quantity {
		if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 500) {
			throw new RangeError(`a quantity is a whole number from 1 to 500, got ${typeof value === "string" ? JSON.stringify(value) : String(value)}`);
		}
		return new Quantity(value);
	}
	get checked(): boolean {
		return this.#checked;
	}
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: Quantity): OrderLine[] {
	return [...lines, { sku, pieces: quantity.value }];
}

export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", Quantity.of(20)), "SOIL-1", Quantity.of(5));
}

export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, Quantity.of(typedIn));
}
