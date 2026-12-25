// Wrong: remembers the promise, also when it was rejected
// Caught by: a read that fails is not remembered
export class Cache<Value> {
	readonly #values = new Map<string, Promise<Value>>();

	get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		const loading = load();
		this.#values.set(key, loading);
		return loading;
	}

	forget(key: string): void {
		this.#values.delete(key);
	}
}
