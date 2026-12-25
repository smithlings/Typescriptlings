// Sound: `addToOrder` takes a line that has checked itself, so article and quantity cannot be mixed up on the way. `JSON.stringify` leaves out `pieces`, which is a getter here
/** addToOrder takes the validated object, so its list of parameters changed as well. */
export class OrderLine {
	readonly sku: string;
	readonly #pieces: number;
	constructor(sku: string, n: unknown) {
		if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 500)
			throw new RangeError(`want 1 to 500, got ${typeof n === "string" ? JSON.stringify(n) : String(n)}`);
		this.sku = sku;
		this.#pieces = n;
	}
	get pieces(): number {
		return this.#pieces;
	}
}
export const addToOrder = (lines: readonly OrderLine[], line: OrderLine): OrderLine[] => [...lines, line];
export const starterSet = (): OrderLine[] => addToOrder(addToOrder([], new OrderLine("FERN-1", 20)), new OrderLine("SOIL-1", 5));
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] =>
	addToOrder(lines, new OrderLine(sku, typedIn));
