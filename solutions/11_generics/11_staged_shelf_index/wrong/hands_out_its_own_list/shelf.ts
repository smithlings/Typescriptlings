// Wrong: the caller gets the list of the index itself and takes a book out of it
// Caught by: stage 3: what a caller does with the list is his own business
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T, K extends keyof T>(items: readonly T[], field: K) {
	const found = Map.groupBy(items, (item) => item[field]);
	return {
		get: (value: T[K]): T | undefined => found.get(value)?.[0],
		all: (value: T[K]): T[] => found.get(value) ?? [],
	};
}
