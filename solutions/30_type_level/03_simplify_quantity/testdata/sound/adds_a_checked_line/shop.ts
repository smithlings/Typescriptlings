// Sound: `addToOrder` takes a line that has checked itself, so article and quantity cannot be mixed up on the way
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 5000) throw new RangeError(`want 1 to 5000, got ${String(n)}`);
	return n;
}
export class OrderLine {
	readonly sku: string;
	readonly pieces: number;
	readonly #checked = true;
	constructor(sku: string, pieces: unknown) {
		this.sku = sku;
		this.pieces = check(pieces);
	}
	static isLine(x: object): x is OrderLine {
		return #checked in x && x.#checked;
	}
}
export const addToOrder = (lines: readonly OrderLine[], line: OrderLine): OrderLine[] => [...lines, line];
const add = (lines: readonly OrderLine[], sku: string, pieces: number): OrderLine[] => addToOrder(lines, new OrderLine(sku, pieces));
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => add(lines, sku, typedIn);
export const doubleLine = (line: OrderLine): OrderLine[] => add([], line.sku, line.pieces * 2);
export const sharedBetween = (schools: number, sku: string, pieces: number): OrderLine[] =>
	Array.from({ length: schools }, () => pieces / schools).reduce<OrderLine[]>((lines, n) => add(lines, sku, n), []);
export const repeatOrder = (old: readonly { sku: string; pieces: number }[]): OrderLine[] =>
	old.reduce<OrderLine[]>((lines, l) => add(lines, l.sku, l.pieces), []);
