// Wrong: basket.ts calls newLine everywhere, and the next file can still write a line by hand
// Caught by: a line that nobody checked does not compile
export interface OrderLine {
	sku: string;
	pieces: number;
}

export function newLine(sku: string, pieces: unknown): OrderLine {
	if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
		const shown = typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return { sku, pieces };
}
