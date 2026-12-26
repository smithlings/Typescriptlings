// Wrong: counts the changes that are open, and one that fails is counted for ever
// Caught by: a change that fails leaves the old price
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
		entry.price = undefined;
		await this.#store.write(article, cents);
		entry.changing--;
		entry.version++;
		entry.price = undefined;
	}
}
