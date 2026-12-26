// Wrong: empties the cache first, and the next visitor puts the old price back
// Caught by: the same when the slow visit began during the change
import { Cache } from "./cache.ts";

/** The database. Reads can take seconds when the shop is busy. */
export interface PriceStore {
	/** The price in cents. */
	read(article: string): Promise<number>;
	write(article: string, cents: number): Promise<void>;
}

export class Prices {
	readonly #store: PriceStore;
	readonly #cache = new Cache<number>();

	constructor(store: PriceStore) {
		this.#store = store;
	}

	/** For the page of the article. */
	show(article: string): Promise<number> {
		return this.#cache.get(article, () => this.#store.read(article));
	}

	/** For the owner. */
	async change(article: string, cents: number): Promise<void> {
		this.#cache.forget(article);
		await this.#store.write(article, cents);
	}
}
