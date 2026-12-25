// Wrong: a readonly list, which stage 1 took, does not compile any more
// Caught by: stage 2: the compiler knows what a field holds, and what comes back
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

export function index<T extends object, K extends keyof T>(items: T[], field: K) {
	const found = new Map<T[K], T[]>();
	for (const item of items) {
		const list = found.get(item[field]);
		if (list) list.push(item);
		else found.set(item[field], [item]);
	}
	const all = (value: T[K]): T[] => [...(found.get(value) ?? [])];
	return { all, get: (value: T[K]): T | undefined => all(value)[0] };
}
