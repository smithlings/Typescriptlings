// Sound: a class holds the checked number, so there is no cast at all, and callers read it with `.value`
export interface OrderLine {
	sku: string;
	pieces: number;
}
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 5000)
		throw new RangeError(`want 1 to 5000, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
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
const toQ = (n: number): Quantity => new Quantity(n);
export const addToOrder = (lines: readonly OrderLine[], sku: string, pieces: Quantity): OrderLine[] => [
	...lines,
	{ sku, pieces: pieces.value },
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
