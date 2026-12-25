// Wrong: the four callers check, and addToOrder looks for too many only, so a fifth caller orders 33.3 bags
// Caught by: a new caller with a wrong number is refused, by the compiler or when it runs
export interface OrderLine { sku: string; pieces: number }
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 5000) throw new RangeError(`want 1 to 5000, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
const toQ = (n: number): number => check(n);
/** A new caller can still order NaN, -4 and 33.3. */
export function addToOrder(lines: readonly OrderLine[], sku: string, pieces: number): OrderLine[] {
	if (pieces > 5000) throw new RangeError(`too many: ${pieces}`);
	return [...lines, { sku, pieces }];
}
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, sku, toQ(typedIn));
export const doubleLine = (line: OrderLine): OrderLine[] => addToOrder([], line.sku, toQ(line.pieces * 2));
export function sharedBetween(schools: number, sku: string, pieces: number): OrderLine[] {
	let lines: OrderLine[] = [];
	for (let i = 0; i < schools; i++) lines = addToOrder(lines, sku, toQ(pieces / schools));
	return lines;
}
export const repeatOrder = (old: readonly { sku: string; pieces: number }[]): OrderLine[] => old.reduce<OrderLine[]>((lines, l) => addToOrder(lines, l.sku, toQ(l.pieces)), []);
