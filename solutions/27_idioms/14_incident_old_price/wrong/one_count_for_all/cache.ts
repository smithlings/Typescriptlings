// Wrong: one counter for all articles, so on a busy day nothing becomes known
// Caught by: a price becomes known, also when another article changed during the read
/** Remembers values, so that each is loaded once. */
export class Cache<Value> {
	readonly #values = new Map<string, Value>();
	#changes = 0;

	async get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		const before = this.#changes;
		const value = await load();
		if (this.#changes === before) this.#values.set(key, value);
		return value;
	}

	forget(key: string): void {
		this.#changes++;
		this.#values.delete(key);
	}
}
