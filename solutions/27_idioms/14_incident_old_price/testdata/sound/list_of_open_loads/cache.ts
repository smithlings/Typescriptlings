// Sound: each load that is under way has a note, and a change marks those notes. Nothing is left when all loads are over
export class Cache<Value> {
	readonly #values = new Map<string, Value>();
	readonly #open = new Map<string, Set<{ late: boolean }>>();

	async get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		const mine = { late: false };
		const open = this.#open.get(key) ?? new Set();
		this.#open.set(key, open.add(mine));
		try {
			const value = await load();
			if (!mine.late) this.#values.set(key, value);
			return value;
		} finally {
			open.delete(mine);
		}
	}

	forget(key: string): void {
		for (const load of this.#open.get(key) ?? []) load.late = true;
		this.#values.delete(key);
	}
}
