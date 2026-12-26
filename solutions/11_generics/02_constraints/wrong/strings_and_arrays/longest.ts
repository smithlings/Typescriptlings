// Wrong: limits T to strings and arrays, so songs do not fit
// Caught by: longest.test.ts TS2345
export function longest<T extends string | readonly unknown[]>(items: readonly T[]): T | undefined {
	let best: T | undefined;
	for (const item of items) {
		if (best === undefined || item.length > best.length) best = item;
	}
	return best;
}

export function within<T extends string | readonly unknown[]>(items: readonly T[], max: number): T[] {
	return items.filter((item) => item.length <= max);
}
