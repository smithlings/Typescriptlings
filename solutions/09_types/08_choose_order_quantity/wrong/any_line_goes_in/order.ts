// Wrong: addToOrder takes a whole line now, and { sku, pieces: 10_500 } is one
// Caught by: a new caller with a wrong number is refused, by the compiler or when it runs
export interface OrderLine { sku: string; pieces: number }
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500) throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
/** Takes any line at all: { sku, pieces: 10_500 } goes in. The test's call only fails on the number of arguments. */
export function addToOrder(lines: readonly OrderLine[], line: OrderLine): OrderLine[] {
	return [...lines, line];
}
export const starterSet = (): OrderLine[] => addToOrder(addToOrder([], { sku: "FERN-1", pieces: 20 }), { sku: "SOIL-1", pieces: 5 });
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, { sku, pieces: check(typedIn) });
