// Wrong: a price of 0 looks like no price
// Caught by: an article that is free is read once
/** Remembers values, so that each is loaded once. One server uses it, and nothing else does. */
export class Cache<Value> {
	readonly #values = new Map<string, Value>();
	/** How often each key was forgotten. */
	readonly #changes = new Map<string, number>();

	/** The value for key. If it is not known yet, load fetches it. */
	async get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known) return known;
		const before = this.#changes.get(key);
		const value = await load();
		// If somebody called forget in the meantime, this value may be from before the change.
		if (this.#changes.get(key) === before) this.#values.set(key, value);
		return value;
	}

	/** Call this when the value has changed, so that the next get loads it again. */
	forget(key: string): void {
		this.#changes.set(key, (this.#changes.get(key) ?? 0) + 1);
		this.#values.delete(key);
	}
}
