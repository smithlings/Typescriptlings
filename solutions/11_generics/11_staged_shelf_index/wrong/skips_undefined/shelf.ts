// Wrong: an item without the optional field is not found under undefined
// Caught by: stage 2: members are found by any of their fields
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T extends object, K extends keyof T>(items: readonly T[], field: K) {
	const found = new Map<T[K], T[]>();
	for (const item of items) {
		if (item[field] === undefined) continue;
		const list = found.get(item[field]);
		if (list) list.push(item);
		else found.set(item[field], [item]);
	}
	const all = (value: T[K]): T[] => [...(found.get(value) ?? [])];
	return { all, get: (value: T[K]): T | undefined => all(value)[0] };
}
