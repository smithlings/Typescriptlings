// Wrong: `Lines.fromStock` makes a line and asks only whether pieces is a number
// Caught by: no other door makes a line without the check
declare const checked: unique symbol;
type Quantity = number & { [checked]: true };
export interface OrderLine {
	sku: string;
	readonly pieces: Quantity;
}
const isAny = (pieces: unknown): pieces is Quantity => typeof pieces === "number";
export const Lines = {
	fromStock(sku: string, pieces: number): OrderLine {
		if (!isAny(pieces)) throw new RangeError("no number");
		return { sku, pieces };
	},
};
export function newLine(sku: string, pieces: unknown): OrderLine {
	if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
		const shown = typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return { sku, pieces: pieces as Quantity };
}
