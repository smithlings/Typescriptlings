// Wrong: compares values as JSON, and two Dates of the same day become one
// Caught by: stage 2: 7 and the text 7 are two values
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T extends object, K extends keyof T>(items: readonly T[], field: K) {
	const found = new Map<string | undefined, T[]>();
	const key = (value: T[K]): string | undefined => JSON.stringify(value);
	for (const item of items) {
		const list = found.get(key(item[field]));
		if (list) list.push(item);
		else found.set(key(item[field]), [item]);
	}
	const all = (value: T[K]): T[] => [...(found.get(key(value)) ?? [])];
	return { all, get: (value: T[K]): T | undefined => all(value)[0] };
}
