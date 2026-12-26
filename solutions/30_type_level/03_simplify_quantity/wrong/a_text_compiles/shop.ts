// Wrong: addToOrder takes unknown, so a call with a text compiles and fails at the customer
// Caught by: the message for a text is short
export interface OrderLine { sku: string; pieces: number }
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 5000) throw new RangeError(`want 1 to 5000, got ${String(n)}`);
	return n;
}
export const addToOrder = (lines: readonly OrderLine[], sku: string, pieces: unknown): OrderLine[] => [...lines, { sku, pieces: check(pieces) }];
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, sku, typedIn);
export const doubleLine = (line: OrderLine): OrderLine[] => addToOrder([], line.sku, line.pieces * 2);
export const sharedBetween = (schools: number, sku: string, pieces: number): OrderLine[] => Array.from({ length: schools }, () => pieces / schools).reduce<OrderLine[]>((lines, n) => addToOrder(lines, sku, n), []);
export const repeatOrder = (old: readonly { sku: string; pieces: number }[]): OrderLine[] => old.reduce<OrderLine[]>((lines, l) => addToOrder(lines, l.sku, l.pieces), []);
