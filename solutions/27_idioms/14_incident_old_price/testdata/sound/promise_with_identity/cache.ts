// Sound: keeps the promise and not the value, so visitors who ask at the same moment share one read
export class Cache<Value> {
	readonly #values = new Map<string, Promise<Value>>();

	get(key: string, load: () => Promise<Value>): Promise<Value> {
		const known = this.#values.get(key);
		if (known !== undefined) return known;
		const loading = load();
		this.#values.set(key, loading);
		loading.catch(() => {
			if (this.#values.get(key) === loading) this.#values.delete(key);
		});
		return loading;
	}

	forget(key: string): void {
		this.#values.delete(key);
	}
}
