// Wrong: uses one type parameter for the elements and the fallback
// Caught by: first.test.ts TS2345
export function first<T>(items: readonly T[]): T | undefined {
	return items[0];
}

export function firstOr<T>(items: readonly T[], fallback: T): T {
	for (const item of items) return item;
	return fallback;
}
