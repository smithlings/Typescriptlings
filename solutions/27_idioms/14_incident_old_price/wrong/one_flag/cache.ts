// Wrong: a flag per key says that it was changed, and the next load takes the flag away for all
// Caught by: two slow visits and two changes, and the reads end in any order
/** Remembers values, so that each is loaded once. One server uses it, and nothing else does. */
export class Cache<Value> {
	readonly #values = new Map<string, Value>();
	readonly #changed = new Set<string>();

	/** The value for key. If it is not known yet, load fetches it. */
	async get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		this.#changed.delete(key);
		const value = await load();
		if (!this.#changed.has(key)) this.#values.set(key, value);
		return value;
	}

	/** Call this when the value has changed, so that the next get loads it again. */
	forget(key: string): void {
		this.#changed.add(key);
		this.#values.delete(key);
	}
}
