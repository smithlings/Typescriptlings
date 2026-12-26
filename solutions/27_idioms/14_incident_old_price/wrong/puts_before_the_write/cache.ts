// Wrong: the cache has the new price before the store took it, and the store refuses
// Caught by: a change that fails leaves the old price
export class Cache<Value> {
	readonly #values = new Map<string, Value>();

	async get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		const value = await load();
		if (!this.#values.has(key)) this.#values.set(key, value);
		return value;
	}

	put(key: string, value: Value): void {
		this.#values.set(key, value);
	}
}
