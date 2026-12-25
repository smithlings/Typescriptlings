// Sound: a brand marks a checked number. `addToOrder` checks once more, because `pieces++` changes the number and keeps the brand
export interface OrderLine {
	sku: string;
	pieces: number;
}
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 5000)
		throw new RangeError(`want 1 to 5000, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
declare const checked: unique symbol;
export type Quantity = number & { readonly [checked]: true };
export const toQ = (n: unknown): Quantity => check(n) as Quantity;
export const addToOrder = (lines: readonly OrderLine[], sku: string, pieces: Quantity): OrderLine[] => [
	...lines,
	{ sku, pieces: check(pieces) },
];
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, sku, toQ(typedIn));
export const doubleLine = (line: OrderLine): OrderLine[] => addToOrder([], line.sku, toQ(line.pieces * 2));
export function sharedBetween(schools: number, sku: string, pieces: number): OrderLine[] {
	let lines: OrderLine[] = [];
	for (let i = 0; i < schools; i++) lines = addToOrder(lines, sku, toQ(pieces / schools));
	return lines;
}
export const repeatOrder = (old: readonly { sku: string; pieces: number }[]): OrderLine[] =>
	old.reduce<OrderLine[]>((lines, l) => addToOrder(lines, l.sku, toQ(l.pieces)), []);
