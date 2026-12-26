// Wrong: `Quantity.of` makes a quantity from any number
// Caught by: a new caller with a wrong number is refused, by the compiler or when it runs
declare const checked: unique symbol;
export type Quantity = number & { [checked]: true };
export const Quantity = {
	of: (pieces: number): Quantity => pieces as Quantity,
	parse(value: unknown): Quantity {
		if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 500) {
			throw new RangeError(`a quantity is a whole number from 1 to 500, got ${typeof value === "string" ? JSON.stringify(value) : String(value)}`);
		}
		return value as Quantity;
	},
};
export interface OrderLine {
	sku: string;
	pieces: Quantity;
}
export function addToOrder(lines: readonly OrderLine[], sku: string, pieces: Quantity): OrderLine[] {
	return [...lines, { sku, pieces }];
}
export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", Quantity.of(20)), "SOIL-1", Quantity.of(5));
}
export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, Quantity.parse(typedIn));
}
