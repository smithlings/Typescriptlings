// The garden shop has grown. `newLine` has checked every quantity since March, and it is
// good at it. In May a van brought 600 bags of soil. A customer had two baskets with 300
// each, and the code that puts them together writes its line itself. Nobody asked
// `newLine`.
//
// Lines are made in many places now, and basket.ts is only one of them. The people who
// load the van read `pieces` and nothing else. So the shop wants more than three
// repairs: a line that nobody checked must not exist.
//
// Done when:
//  - an object like `{ sku: "IVY-3", pieces: typedIn }` is no `OrderLine`: it does
//    not compile, in any file. The same goes for a copy of a line with other pieces, and
//    for new pieces in a line that is there already. If line.ts exports something else that
//    makes a line, the tests call it with `(sku, pieces)`, `(pieces, sku)` and
//    `({ sku, pieces })`, and in no other way.
//  - `newLine` still makes a line, and everybody can read its `pieces` as a number.
//  - `together`, `changePieces`, `weekly` and `loadingText` in basket.ts return the same
//    as before. When the pieces of a new line are not a whole number from 1 to 500, they
//    throw the RangeError of `newLine`.
//  - the code has no `any` and no `!`, and at most one `as`, inside `newLine`.
/** A number that newLine has checked. Nothing else makes one. */
type Quantity = number & { readonly __brand: "Quantity" };

export interface OrderLine {
	sku: string;
	readonly pieces: Quantity;
}

export function newLine(sku: string, pieces: unknown): OrderLine {
	if (typeof pieces !== "number" || !Number.isInteger(pieces) || pieces < 1 || pieces > 500) {
		const shown = typeof pieces === "string" ? JSON.stringify(pieces) : String(pieces);
		throw new RangeError(`a quantity is a whole number from 1 to 500, got ${shown}`);
	}
	return { sku, pieces: pieces as Quantity };
}
