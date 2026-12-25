// Wrong: all callers use one function that calls every number checked, and it checks nothing
// Caught by: no way into an order lets a wrong number through
type Quantity = number & { readonly __brand: "Quantity" };

const toQuantity = (n: number): Quantity => n as Quantity;

export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, pieces: Quantity): OrderLine[] {
	return [...lines, { sku, pieces }];
}

/** A customer types a number on the page of the shop. */
export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, toQuantity(typedIn));
}

/** The button "twice as much". */
export function doubleLine(line: OrderLine): OrderLine[] {
	return addToOrder([], line.sku, toQuantity(line.pieces * 2));
}

/** Some schools share one delivery, and each gets a line of its own. */
export function sharedBetween(schools: number, sku: string, pieces: number): OrderLine[] {
	let lines: OrderLine[] = [];
	for (let i = 0; i < schools; i++) lines = addToOrder(lines, sku, toQuantity(pieces / schools));
	return lines;
}

/** What a customer ordered last year, once more. */
export function repeatOrder(old: readonly { sku: string; pieces: number }[]): OrderLine[] {
	return old.reduce<OrderLine[]>((lines, { sku, pieces }) => addToOrder(lines, sku, toQuantity(pieces)), []);
}
