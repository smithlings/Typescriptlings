// I AM NOT DONE

// sort, reverse and splice change the array in place, and sort and reverse
// return that same array, so the result looks like a copy but is not. ES2023
// added versions that return a new array and leave the original alone.
//
//	const backwards = steps.toReversed(); // steps is unchanged
//
// Do not reorder data you did not create, such as props, state, or an array a
// caller passed in. Sorting React state in place is a classic way to make a
// component stop re-rendering. An array you made yourself a moment ago is
// yours, and changing it hurts nobody.
//
// TODO:
//  1. For each of the three functions, find out whose array it changes.
//  2. Fix the ones that change the caller's. One is right as it is.
//
// Done when: `newestFirst`, `without` and `idsBackwards` leave the caller's
// array of each `Order` as it was, and:
//  - `newestFirst` returns up to limit orders, the newest first.
//  - `without` leaves out the order with that id. With an unknown id, all stay.
//  - `idsBackwards` returns the ids from last to first.
export interface Order {
	id: string;
	placedAt: number;
}

export function newestFirst(orders: Order[], limit: number): Order[] {
	return orders.sort((a, b) => b.placedAt - a.placedAt).slice(0, limit);
}

export function without(orders: Order[], id: string): Order[] {
	orders.splice(
		orders.findIndex((o) => o.id === id),
		1,
	);
	return orders;
}

export function idsBackwards(orders: Order[]): string[] {
	return orders.map((o) => o.id).reverse();
}
