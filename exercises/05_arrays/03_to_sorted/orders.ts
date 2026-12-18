// I AM NOT DONE

// sort, reverse and splice change the array in place, and sort and reverse
// return that same array, so the result looks like a copy but is not. ES2023
// added versions that return a new array and leave the original alone.
//
//	const backwards = steps.toReversed(); // steps is unchanged
//
// Do not reorder data you did not create, such as props, state, or an array a
// caller passed in. Sorting React state in place is a classic way to make a
// component stop re-rendering.
//
// TODO:
//  1. Return the newest orders without reordering the caller's array.
//
// Done when: `newestFirst` returns the newest orders up to the limit, newest
// first, and the caller's array keeps its order.
export interface Order {
	id: string;
	placedAt: number;
}

export function newestFirst(orders: Order[], limit: number): Order[] {
	return orders.sort((a, b) => b.placedAt - a.placedAt).slice(0, limit);
}
