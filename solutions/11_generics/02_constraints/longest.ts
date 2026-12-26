// A bare T can be anything, so the function may not touch any property of
// it, and the body of `longest` does not compile. Swapping T for a fixed type
// fixes the body and breaks callers: some can no longer call it, and the
// others get a value back that has forgotten what it was.
//
//	function byId<T extends { id: string }>(items: readonly T[], id: string): T | undefined
//
// Ask for the smallest shape the body needs. Asking for a whole User when you
// only read .id makes the function useless for orders.
//
// Done when: `longest` and `within` return the caller's own item type, and:
//  - `longest` gives the longest item, the first of several, or undefined.
//  - `within` gives the items whose length is at most max.
//  - Both take strings, arrays and anything else with a length, and nothing
//    without one.
export function longest<T extends { readonly length: number }>(items: readonly T[]): T | undefined {
	let best: T | undefined;
	for (const item of items) {
		if (best === undefined || item.length > best.length) best = item;
	}
	return best;
}

export function within<T extends { readonly length: number }>(items: readonly T[], max: number): T[] {
	return items.filter((item) => item.length <= max);
}
