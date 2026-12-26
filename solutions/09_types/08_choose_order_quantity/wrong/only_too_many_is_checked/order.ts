// Wrong: addToOrder looks for too many only, so the next caller orders 0, minus 3 or NaN pots
// Caught by: a new caller with a wrong number is refused, by the compiler or when it runs
export interface OrderLine { sku: string; pieces: number }
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500) throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
/** A third caller can still order NaN, 0, -3 and 1.5. */
export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	if (quantity > 500) throw new RangeError(`too many: ${quantity}`);
	return [...lines, { sku, pieces: quantity }];
}
export const starterSet = (): OrderLine[] => addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, sku, check(typedIn));
