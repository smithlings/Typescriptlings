// Wrong: the class has only public fields, so a plain object with the same fields counts as one
// Caught by: a line that nobody checked does not compile
export class OrderLine {
	readonly sku: string;
	readonly pieces: number;

	private constructor(sku: string, pieces: number) {
		this.sku = sku;
		this.pieces = pieces;
	}

	static of(sku: string, pieces: unknown): OrderLine {
		if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
			const shown = typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces);
			throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
		}
		return new OrderLine(sku, pieces);
	}
}

export const newLine = (sku: string, pieces: unknown): OrderLine => OrderLine.of(sku, pieces);
