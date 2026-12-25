// Sound: a class holds the checked number, so there is no cast at all, and callers read it with `.value`
export interface OrderLine {
	sku: string;
	pieces: number;
}
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500)
		throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
export class Quantity {
	readonly #n: number;
	constructor(n: unknown) {
		this.#n = check(n);
	}
	get value(): number {
		return this.#n;
	}
}
export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: Quantity): OrderLine[] {
	return [...lines, { sku, pieces: quantity.value }];
}
export const starterSet = (): OrderLine[] => addToOrder(addToOrder([], "FERN-1", new Quantity(20)), "SOIL-1", new Quantity(5));
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] =>
	addToOrder(lines, sku, new Quantity(typedIn));
