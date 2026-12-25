// Sound: a union of the 500 numbers. `addToOrder([], "IVY-3", 501)` does not compile, and the compiler builds 500 types for it
export interface OrderLine {
	sku: string;
	pieces: number;
}
type UpTo<N extends number, Seen extends unknown[] = [unknown], All = never> = Seen["length"] extends N
	? All | N
	: UpTo<N, [...Seen, unknown], All | Seen["length"]>;
export type Quantity = UpTo<500>;
const isQuantity = (n: unknown): n is Quantity => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 500;
export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: Quantity): OrderLine[] {
	return [...lines, { sku, pieces: quantity }];
}
export const starterSet = (): OrderLine[] => addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	if (!isQuantity(typedIn))
		throw new RangeError(`want 1 to 500, got ${typeof typedIn === "string" ? JSON.stringify(typedIn) : String(typedIn)}`);
	return addToOrder(lines, sku, typedIn);
}
