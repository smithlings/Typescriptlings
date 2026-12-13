// A bare T can be anything, so the function may not touch any property of
// it. A constraint says what T must have, and lets the body use exactly
// that, while the caller still gets their own type back:
//
//	function byId<T extends { id: string }>(items: readonly T[], id: string): T | undefined
//
// Constrain to the smallest shape the body needs. Asking for a whole User
// when you only read .id makes the function useless for orders.
//
// TODO:
//  1. Constrain T so the body may read .length, and keep returning T.
export function longest<T extends { readonly length: number }>(items: readonly T[]): T | undefined {
	let best: T | undefined;
	for (const item of items) {
		if (best === undefined || item.length > best.length) best = item;
	}
	return best;
}
