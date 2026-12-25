// Wrong: takes only objects whose field is a text, a number, true/false or empty, so nobody can look up a Date
// Caught by: stage 2: the compiler knows what a field holds, and what comes back
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T extends Record<K, string | number | boolean | null | undefined>, K extends keyof T>(items: readonly T[], field: K) {
	const found = new Map<T[K], T[]>();
	for (const item of items) {
		const list = found.get(item[field]);
		if (list) list.push(item);
		else found.set(item[field], [item]);
	}
	const all = (value: T[K]): T[] => [...(found.get(value) ?? [])];
	return { all, get: (value: T[K]): T | undefined => all(value)[0] };
}
