// Sound: the line is a class that checks itself, so a line made anywhere else is checked as well
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500)
		throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
/** The validated object: the line itself is what was checked. */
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
export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	return [...lines, new OrderLine(sku, quantity)];
}
export const starterSet = (): OrderLine[] => addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, sku, typedIn);
