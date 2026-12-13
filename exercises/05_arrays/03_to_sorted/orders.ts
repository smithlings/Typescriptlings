// I AM NOT DONE

// sort, reverse and splice change the array in place. ES2023 added copies
// that return a new array instead: toSorted, toReversed, toSpliced, and with
// (replace one element).
//
//	const newest = orders.toSorted((a, b) => b.placedAt - a.placedAt);
//
// Use the to- versions on data you did not create, such as props, state, or
// an array a caller passed in. Sorting a React state array in place is a
// classic way to make a component stop re-rendering.
//
// TODO:
//  1. Return the newest orders without reordering the caller's array.
export interface Order {
	id: string;
	placedAt: number;
}

export function newestFirst(orders: Order[], limit: number): Order[] {
	return orders.sort((a, b) => b.placedAt - a.placedAt).slice(0, limit);
}
