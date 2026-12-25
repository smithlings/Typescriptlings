// Wrong: the field is a plain text, so nobody knows what it holds
// Caught by: stage 2: the compiler knows what a field holds, and what comes back
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T extends object>(items: readonly T[], field: keyof T) {
	const found = Map.groupBy(items, (item): unknown => item[field]);
	return {
		get: (value: unknown): T | undefined => found.get(value)?.[0],
		all: (value: unknown): T[] => [...(found.get(value) ?? [])],
	};
}
