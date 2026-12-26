// Sound: a brand marks a checked number. `addToOrder` checks once more, because `quantity++` changes the number and keeps the brand
export interface OrderLine {
	sku: string;
	pieces: number;
}
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500)
		throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
declare const checked: unique symbol;
export type Quantity = number & { readonly [checked]: true };
export const toQuantity = (n: unknown): Quantity => check(n) as Quantity;
export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: Quantity): OrderLine[] {
	return [...lines, { sku, pieces: check(quantity) }];
}
export const starterSet = (): OrderLine[] => addToOrder(addToOrder([], "FERN-1", toQuantity(20)), "SOIL-1", toQuantity(5));
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] =>
	addToOrder(lines, sku, toQuantity(typedIn));
