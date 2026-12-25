// Wrong: has the right constraint and returns any, so callers get no checks
// Caught by: longest.test.ts TS2322
export function longest<T extends { readonly length: number }>(items: readonly T[]): any {
	let best: T | undefined;
	for (const item of items) {
		if (best === undefined || item.length > best.length) best = item;
	}
	return best;
}

export function within<T extends { readonly length: number }>(items: readonly T[], max: number): any[] {
	return items.filter((item) => item.length <= max);
}
