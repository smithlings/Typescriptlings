// Wrong: the mark is on the whole line, so a copy with other pieces still has it
// Caught by: a changed line does not compile either
function check(n: unknown): number {
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500) throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
	return n;
}
declare const checked: unique symbol;
export type OrderLine = { readonly sku: string; readonly pieces: number } & { readonly [checked]: true };
export const newLine = (sku: string, pieces: unknown): OrderLine => ({ sku, pieces: check(pieces) }) as OrderLine;
