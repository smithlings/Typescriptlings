// Sound: a predicate gives the brand, so the cast is gone. The compiler still has to believe the predicate
declare const checked: unique symbol;
export type Pieces = number & { [checked]: true };
export interface OrderLine {
	sku: string;
	readonly pieces: Pieces;
}
const isPieces = (n: unknown): n is Pieces => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 500;
export function newLine(sku: string, pieces: unknown): OrderLine {
	if (!isPieces(pieces)) throw new RangeError(`want 1 to 500, got ${typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces)}`);
	return { sku, pieces };
}
