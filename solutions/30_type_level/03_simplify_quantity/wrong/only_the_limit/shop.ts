// Wrong: the check in fromPage knows the new limit, and the other callers still have none
// Caught by: no way into an order lets a wrong number through
export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, pieces: number): OrderLine[] {
	return [...lines, { sku, pieces }];
}

/** A customer types a number on the page of the shop. */
export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	if (!Number.isInteger(typedIn) || typedIn < 1 || typedIn > 5_000) {
		throw new RangeError(`a quantity is a whole number from 1 to 5,000, got ${typedIn}`);
	}
	return addToOrder(lines, sku, typedIn);
}

/** The button "twice as much". */
export function doubleLine(line: OrderLine): OrderLine[] {
	return addToOrder([], line.sku, line.pieces * 2);
}

/** Some schools share one delivery, and each gets a line of its own. */
export function sharedBetween(schools: number, sku: string, pieces: number): OrderLine[] {
	let lines: OrderLine[] = [];
	for (let i = 0; i < schools; i++) lines = addToOrder(lines, sku, pieces / schools);
	return lines;
}

/** What a customer ordered last year, once more. */
export function repeatOrder(old: readonly { sku: string; pieces: number }[]): OrderLine[] {
	return old.reduce<OrderLine[]>((lines, { sku, pieces }) => addToOrder(lines, sku, pieces), []);
}
