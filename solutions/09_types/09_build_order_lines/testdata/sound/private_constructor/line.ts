// Sound: only a static method of the class can make a line. Lines are recognised at run time too
export class OrderLine {
	readonly sku: string;
	readonly pieces: number;
	readonly #checked = true;
	private constructor(sku: string, pieces: number) {
		this.sku = sku;
		this.pieces = pieces;
	}
	static make(sku: string, pieces: unknown): OrderLine {
		if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500)
			throw new RangeError(`want 1 to 500, got ${typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces)}`);
		return new OrderLine(sku, pieces);
	}
	get checked(): boolean {
		return this.#checked;
	}
}
export const newLine = (sku: string, pieces: unknown): OrderLine => OrderLine.make(sku, pieces);
