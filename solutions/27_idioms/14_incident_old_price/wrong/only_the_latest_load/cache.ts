// Wrong: only the load that began last may store its price
// Caught by: the first of two slow reads makes the price known
export class Cache<Value> {
	readonly #values = new Map<string, Value>();
	readonly #loads = new Map<string, symbol>();

	async get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		const mine = Symbol(key);
		this.#loads.set(key, mine);
		try {
			const value = await load();
			if (this.#loads.get(key) === mine) this.#values.set(key, value);
			return value;
		} finally {
			if (this.#loads.get(key) === mine) this.#loads.delete(key);
		}
	}

	forget(key: string): void {
		this.#loads.delete(key);
		this.#values.delete(key);
	}
}
