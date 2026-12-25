// Sound: the constructor checks, so it can be public, and there is neither a brand nor a cast. `JSON.stringify` leaves out `pieces`, which is a getter here
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500)
		throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
export class OrderLine {
	readonly sku: string;
	readonly #pieces: number;
	constructor(sku: string, pieces: unknown) {
		this.sku = sku;
		this.#pieces = check(pieces);
	}
	get pieces(): number {
		return this.#pieces;
	}
}
export const newLine = (sku: string, pieces: unknown): OrderLine => new OrderLine(sku, pieces);
