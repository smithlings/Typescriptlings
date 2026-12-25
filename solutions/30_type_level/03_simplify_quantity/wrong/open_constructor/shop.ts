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
		if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 5_000) {
			throw new RangeError(`a quantity is a whole number from 1 to 5_000, got ${typeof value === "string" ? JSON.stringify(value) : String(value)}`);
		}
		return new Quantity(value);
	}
	get checked(): boolean {
		return this.#checked;
	}
}

export function addToOrder(lines: readonly OrderLine[], sku: string, pieces: Quantity): OrderLine[] {
	return [...lines, { sku, pieces: pieces.value }];
}

/** A customer types a number on the page of the shop. */
export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, Quantity.of(typedIn));
}

/** The button "twice as much". */
export function doubleLine(line: OrderLine): OrderLine[] {
	return addToOrder([], line.sku, Quantity.of(line.pieces * 2));
}

/** Some schools share one delivery, and each gets a line of its own. */
export function sharedBetween(schools: number, sku: string, pieces: number): OrderLine[] {
	let lines: OrderLine[] = [];
	for (let i = 0; i < schools; i++) lines = addToOrder(lines, sku, Quantity.of(pieces / schools));
	return lines;
}

/** What a customer ordered last year, once more. */
export function repeatOrder(old: readonly { sku: string; pieces: number }[]): OrderLine[] {
	return old.reduce<OrderLine[]>((lines, { sku, pieces }) => addToOrder(lines, sku, Quantity.of(pieces)), []);
}
