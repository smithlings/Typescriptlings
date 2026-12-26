// Wrong: newLine checks, and new OrderLine("IVY-3", 10_500) next to it does not
// Caught by: no other door makes a line without the check
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500) throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
/** Anybody can write new OrderLine("IVY-3", 10_500), and nothing checks it. */
export class OrderLine {
	readonly sku: string;
	readonly #pieces: number;
	constructor(sku: string, pieces: number) {
		this.sku = sku;
		this.#pieces = pieces;
	}
	get pieces(): number {
		return this.#pieces;
	}
}
export const newLine = (sku: string, pieces: unknown): OrderLine => new OrderLine(sku, check(pieces));
