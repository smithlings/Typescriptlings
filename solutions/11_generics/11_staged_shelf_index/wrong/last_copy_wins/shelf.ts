// Wrong: the second copy takes the place of the first one
// Caught by: stage 3: who asks for one book gets the first copy
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T, K extends keyof T>(items: readonly T[], field: K) {
	const one = new Map(items.map((item) => [item[field], item]));
	const found = Map.groupBy(items, (item) => item[field]);
	return {
		get: (value: T[K]): T | undefined => one.get(value),
		all: (value: T[K]): T[] => [...(found.get(value) ?? [])],
	};
}
