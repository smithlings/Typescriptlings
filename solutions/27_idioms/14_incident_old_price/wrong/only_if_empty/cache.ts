// Wrong: stores only if there is no value yet, and right after a change there is none
// Caught by: the same when nobody looks right after the change
/** Remembers values, so that each is loaded once. One server uses it, and nothing else does. */
export class Cache<Value> {
	readonly #values = new Map<string, Value>();

	/** The value for key. If it is not known yet, load fetches it. */
	async get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		const value = await load();
		if (!this.#values.has(key)) this.#values.set(key, value);
		return value;
	}

	/** Call this when the value has changed, so that the next get loads it again. */
	forget(key: string): void {
		this.#values.delete(key);
	}
}
