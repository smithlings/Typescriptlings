// Wrong: every key of an object is a text, so 7 and "7" are the same shelf
// Caught by: stage 2: 7 and the text 7 are two values
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T extends object, K extends keyof T>(items: readonly T[], field: K) {
	const found = new Map<string, T[]>();
	for (const item of items) found.set(String(item[field]), [...(found.get(String(item[field])) ?? []), item]);
	return {
		get: (value: T[K]): T | undefined => found.get(String(value))?.[0],
		all: (value: T[K]): T[] => [...(found.get(String(value)) ?? [])],
	};
}
