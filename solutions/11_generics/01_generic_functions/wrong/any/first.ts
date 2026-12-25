// Wrong: returns any, which accepts everything and checks nothing
// Caught by: first.test.ts TS2322
export function first(items: readonly any[]): any {
	return items[0];
}

export function firstOr(items: readonly any[], fallback: any): any {
	for (const item of items) return item;
	return fallback;
}
