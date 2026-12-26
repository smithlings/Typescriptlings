// I AM NOT DONE

// The garden shop wrote the numbers from 1 to 500 into a type. `addToOrder` takes a
// `Quantity`, and at first everybody liked it: 501 got a red line in the editor.
//
// Now the city parks are customers. They may order up to 5,000 pieces per line.
// Somebody changes the 500 in the type to 5000, and the file no longer compiles. While
// looking for the reason, she finds a line with 33.333333333333336 bags of soil
// in last week's orders.
//
// Done when:
//  - `fromPage`, `doubleLine`, `sharedBetween` and `repeatOrder` make an `OrderLine` for
//    each whole number from 1 to 5,000. For everything else they throw a RangeError
//    that says which number was wrong.
//  - a new caller of `addToOrder` cannot order anything but a whole number from 1 to
//    5,000: the call does not compile, or it throws a RangeError.
//    If you export something that makes a quantity or a line, the tests call it with `(pieces)`,
//    `(sku, pieces)`, `(pieces, sku)` and `({ sku, pieces })`, and in no other way.
//  - a call of `addToOrder` with a text does not compile, and the message is short: no
//    list of numbers.
//  - the file has at most one `as`.
/**
 * 1 | 2 | 3 | ... | N. It makes the list `Seen` longer, entry by entry, and collects the lengths in `All`.
 * What stands after `=` is the value that each of the two has at the start.
 */
type UpTo<N extends number, Seen extends unknown[] = [unknown], All = never> = Seen["length"] extends N
	? All | N
	: UpTo<N, [...Seen, unknown], All | Seen["length"]>;

export type Quantity = UpTo<500>;

export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, pieces: Quantity): OrderLine[] {
	return [...lines, { sku, pieces }];
}

/** A customer types a number on the page of the shop. */
export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	if (!Number.isInteger(typedIn) || typedIn < 1 || typedIn > 500) {
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${typedIn}`);
	}
	return addToOrder(lines, sku, typedIn as Quantity);
}

/** The button "twice as much". */
export function doubleLine(line: OrderLine): OrderLine[] {
	return addToOrder([], line.sku, (line.pieces * 2) as Quantity);
}

/** Some schools share one delivery, and each gets a line of its own. */
export function sharedBetween(schools: number, sku: string, pieces: number): OrderLine[] {
	let lines: OrderLine[] = [];
	for (let i = 0; i < schools; i++) lines = addToOrder(lines, sku, (pieces / schools) as Quantity);
	return lines;
}

/** What a customer ordered last year, once more. */
export function repeatOrder(old: readonly { sku: string; pieces: number }[]): OrderLine[] {
	return old.reduce<OrderLine[]>((lines, { sku, pieces }) => addToOrder(lines, sku, pieces as Quantity), []);
}
