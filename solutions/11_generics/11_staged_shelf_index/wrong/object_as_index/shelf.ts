// Wrong: an object finds "constructor", which is no book
// Caught by: whatever is typed at the desk, only a book comes back
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T extends object, K extends keyof T>(items: readonly T[], field: K) {
	const first: Record<string, T> = {};
	for (const item of items) if (!Object.hasOwn(first, String(item[field]))) first[String(item[field])] = item;
	const found = Map.groupBy(items, (item) => item[field]);
	return {
		get: (value: T[K]): T | undefined => first[String(value)],
		all: (value: T[K]): T[] => [...(found.get(value) ?? [])],
	};
}
