export class OrderLine {
	readonly #checked = true;
	readonly sku: string;
	readonly pieces: number;
	constructor({ sku, pieces }: { sku: string; pieces: number }) {
		this.sku = sku;
		this.pieces = pieces;
	}
	get checked(): boolean {
		return this.#checked;
	}
	
}

export function newLine(sku: string, pieces: unknown): OrderLine {
	if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces)}`);
	}
	return new OrderLine({ sku, pieces });
}
