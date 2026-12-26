// Wrong: after a failure it puts back the price from before, and in the meantime another change was saved
// Caught by: two changes at the same time, and the first one fails after the second one is over
export interface PriceStore {
	read(article: string): Promise<number>;
	write(article: string, cents: number): Promise<void>;
}
interface Entry { version: number; changing: number; price: number | undefined }
export class Prices {
	readonly #store: PriceStore;
	readonly #entries = new Map<string, Entry>();
	constructor(store: PriceStore) {
		this.#store = store;
	}
	#entry(article: string): Entry {
		const entry = this.#entries.get(article) ?? { version: 0, changing: 0, price: undefined };
		this.#entries.set(article, entry);
		return entry;
	}
	async show(article: string): Promise<number> {
		const entry = this.#entry(article);
		if (entry.price !== undefined) return entry.price;
		const { version } = entry;
		const price = await this.#store.read(article);
		if (entry.version === version && entry.changing === 0) entry.price = price;
		return price;
	}
	async change(article: string, cents: number): Promise<void> {
		const entry = this.#entry(article);
		entry.changing++;
		entry.version++;
		const old = entry.price;
		entry.price = undefined;
		try {
			await this.#store.write(article, cents);
			entry.price = undefined;
		} catch (err) {
			entry.price = old;
			throw err;
		} finally {
			entry.changing--;
			entry.version++;
		}
	}
}
