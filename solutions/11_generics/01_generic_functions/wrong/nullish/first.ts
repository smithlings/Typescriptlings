// Wrong: asks the element whether the list is empty, so [null, 1] gives the fallback
// Caught by: firstOr returns the first element, or the fallback when there is none
export function first<T>(items: readonly T[]): T | undefined {
	return items[0];
}

export function firstOr<T, F>(items: readonly T[], fallback: F): T | F {
	return items[0] ?? fallback;
}
