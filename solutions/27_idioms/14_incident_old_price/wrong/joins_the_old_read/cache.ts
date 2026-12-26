// Wrong: visitors share a read that is under way, also one from before the change
// Caught by: the new price stays, also when a slow visit began before the change
/** Remembers values, so that each is loaded once. */
export class Cache<Value> {
	readonly #values = new Map<string, Promise<Value>>();

	get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		const loading = load();
		this.#values.set(key, loading);
		loading.then(
			() => this.#values.set(key, loading),
			() => this.#values.delete(key),
		);
		return loading;
	}

	forget(key: string): void {
		this.#values.delete(key);
	}
}
