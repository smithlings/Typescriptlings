// Wrong: the class has another name than the type, and its constructor checks nothing
// Caught by: no other door makes a line without the check
export class Line {
	readonly #checked = true;
	readonly sku: string;
	readonly pieces: number;
	constructor(sku: string, pieces: number) {
		this.sku = sku;
		this.pieces = pieces;
	}
	get checked(): boolean {
		return this.#checked;
	}
}
export type OrderLine = Line;

export function newLine(sku: string, pieces: unknown): OrderLine {
	if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces)}`);
	}
	return new Line(sku, pieces);
}
