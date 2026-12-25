// A garden shop sells 1 to 500 plants per order line. In March a van brought
// 10,500 pots of ivy to a flat with one balcony. Since then there is a sentence on
// the wall of the office:
//
//	`addToOrder` may only get 1 to 500.
//
// Today it has two callers. A colleague types the numbers of the starter set into
// the code. The page of the shop hands over what a customer typed. That has the type
// `number`, but nobody looked at it: it can also be NaN, or text.
//
// How the sentence becomes code is your decision, and you may change every type.
// Once the tests pass, the runner shows you two designs and asks which you prefer.
//
// Done when:
//  - `starterSet` returns its two lines, and `fromPage` adds an `OrderLine` for each
//    whole number from 1 to 500. The list that the caller passed in stays as it is.
//  - for everything else `fromPage` throws a RangeError that says which value was
//    wrong. The text "20" is refused as well, and only text stands in quotes in the message.
//  - next month somebody writes a third caller. A call of `addToOrder` with anything but a
//    whole number from 1 to 500 does not compile, or it throws a RangeError.
//    If you export something that makes a quantity or a line, the tests call it with `(pieces)`,
//    `(sku, pieces)`, `(pieces, sku)` and `({ sku, pieces })`, and in no other way.
export interface OrderLine {
	sku: string;
	pieces: number;
}

export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500) {
		const shown = typeof quantity === "string" ? JSON.stringify(quantity) : String(quantity);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return [...lines, { sku, pieces: quantity }];
}

export function starterSet(): OrderLine[] {
	return addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
}

export function fromPage(lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] {
	return addToOrder(lines, sku, typedIn);
}
