// Wrong: addToOrder takes a whole line now, and { sku, pieces: 10_500 } is one
// Caught by: a new caller with a wrong number is refused, by the compiler or when it runs
export interface OrderLine { sku: string; pieces: number }
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 5000) throw new RangeError(`want 1 to 5000, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
/** addToOrder([], { sku: "IVY-3", pieces: 10_500 }) compiles and is in the order. */
export const addToOrder = (lines: readonly OrderLine[], line: OrderLine): OrderLine[] => [...lines, line];
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, { sku, pieces: check(typedIn) });
export const doubleLine = (line: OrderLine): OrderLine[] => addToOrder([], { sku: line.sku, pieces: check(line.pieces * 2) });
export const sharedBetween = (schools: number, sku: string, pieces: number): OrderLine[] => Array.from({ length: schools }, () => ({ sku, pieces: check(pieces / schools) }));
export const repeatOrder = (old: readonly { sku: string; pieces: number }[]): OrderLine[] => old.map(({ sku, pieces }) => ({ sku, pieces: check(pieces) }));
