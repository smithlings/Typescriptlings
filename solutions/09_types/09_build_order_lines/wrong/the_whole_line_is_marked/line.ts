// Wrong: the mark sits on the line, and a copy with other pieces takes it along
// Caught by: a changed line does not compile either
/** The mark of a line that newLine has checked. */
type Checked = { readonly __brand: "checked" };

export type OrderLine = { sku: string; pieces: number } & Checked;

export function newLine(sku: string, pieces: unknown): OrderLine {
	if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
		const shown = typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return { sku, pieces } as OrderLine;
}
