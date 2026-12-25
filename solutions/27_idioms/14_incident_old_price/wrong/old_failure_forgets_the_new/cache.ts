// Wrong: the cache keeps promises, and an old read that fails throws the new price away
// Caught by: a slow read that began before the change fails after it
export class Cache<Value> {
	readonly #values = new Map<string, Promise<Value>>();
	get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known) return known;
		const loading = load();
		this.#values.set(key, loading);
		loading.catch(() => this.#values.delete(key));
		return loading;
	}
	forget(key: string): void {
		this.#values.delete(key);
	}
}
