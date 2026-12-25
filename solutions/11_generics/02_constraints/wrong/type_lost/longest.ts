// Wrong: returns only the length of the items within
// Caught by: longest.test.ts TS2322
export function longest<T extends { readonly length: number }>(items: readonly T[]): T | undefined {
	let best: T | undefined;
	for (const item of items) {
		if (best === undefined || item.length > best.length) best = item;
	}
	return best;
}

export function within(items: readonly { length: number }[], max: number): { length: number }[] {
	return items.filter((item) => item.length <= max);
}
