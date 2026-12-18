// A bare T can be anything, so the function may not touch any property of
// it, and the body below does not compile. Swapping T for a fixed type such
// as string fixes the body and breaks every caller with arrays, or anything
// else that has a length.
//
//	function byId<T extends { id: string }>(items: readonly T[], id: string): T | undefined
//
// Ask for the smallest shape the body needs. Asking for a whole User when you
// only read .id makes the function useless for orders.
//
// Done when: `longest` returns the item with the greatest length, for
// strings, arrays or anything else with a length, typed as the caller's own
// item type, and undefined for an empty list.
export function longest<T extends { readonly length: number }>(items: readonly T[]): T | undefined {
	let best: T | undefined;
	for (const item of items) {
		if (best === undefined || item.length > best.length) best = item;
	}
	return best;
}
