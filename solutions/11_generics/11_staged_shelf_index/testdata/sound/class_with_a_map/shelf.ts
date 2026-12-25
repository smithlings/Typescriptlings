// Sound: a class fills a Map in its constructor, and `index` only makes one
export interface Book {
	isbn: string;
	title: string;
	author: string;
}

class Index<T, K extends keyof T> {
	readonly #found = new Map<T[K], T[]>();
	constructor(items: readonly T[], field: K) {
		for (const item of items) {
			const same = this.#found.get(item[field]);
			if (same === undefined) this.#found.set(item[field], [item]);
			else same.push(item);
		}
	}
	get(value: T[K]): T | undefined {
		return this.all(value)[0];
	}
	all(value: T[K]): T[] {
		return this.#found.get(value)?.slice() ?? [];
	}
}

export const index = <T, K extends keyof T>(items: readonly T[], field: K): Index<T, K> => new Index(items, field);
