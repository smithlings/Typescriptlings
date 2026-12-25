// Wrong: new OrderLine({ sku, pieces }) makes a line, and nobody checks the pieces there
// Caught by: a new caller with a wrong number is refused, by the compiler or when it runs
export class OrderLine {
	readonly #made = true;
	readonly sku: string;
	readonly pieces: number;
	constructor({ sku, pieces }: { sku: string; pieces: number }) {
		this.sku = sku;
		this.pieces = pieces;
	}
	get made(): boolean {
		return this.#made;
	}
}
export function addToOrder(lines: readonly OrderLine[], line: OrderLine): OrderLine[] {
	return [...lines, line];
}
export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	const value: unknown = typedIn;
	if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 5000) {
		throw new RangeError(`1 to 5000, got ${typeof value === "string" ? JSON.stringify(value) : String(value)}`);
	}
	return addToOrder(lines, new OrderLine({ sku, pieces: value }));
}

export const doubleLine = (line: OrderLine): OrderLine[] => fromPage([], line.sku, line.pieces * 2);
export const sharedBetween = (schools: number, sku: string, pieces: number): OrderLine[] =>
	Array.from({ length: schools }, () => fromPage([], sku, pieces / schools)).flat();
export const repeatOrder = (old: readonly { sku: string; pieces: number }[]): OrderLine[] => old.flatMap(({ sku, pieces }) => fromPage([], sku, pieces));
