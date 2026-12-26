// Sound: the line is a class that checks itself, so a line made anywhere else is checked as well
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
export const addToOrder = (lines: readonly OrderLine[], sku: string, pieces: number): OrderLine[] => [...lines, new OrderLine(sku, pieces)];
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, sku, typedIn);
export const doubleLine = (line: OrderLine): OrderLine[] => addToOrder([], line.sku, line.pieces * 2);
export const sharedBetween = (schools: number, sku: string, pieces: number): OrderLine[] =>
	Array.from({ length: schools }, () => pieces / schools).reduce<OrderLine[]>((lines, n) => addToOrder(lines, sku, n), []);
export const repeatOrder = (old: readonly { sku: string; pieces: number }[]): OrderLine[] =>
	old.reduce<OrderLine[]>((lines, l) => addToOrder(lines, l.sku, l.pieces), []);
