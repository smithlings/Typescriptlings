// Wrong: puts the new price into the cache, and of two changes at once the older answer stays for good
// Caught by: two changes at the same time, and the answer to the first one comes last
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
