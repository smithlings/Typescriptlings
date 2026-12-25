// Wrong: changes wait for each other, and after one that failed no other is ever written
// Caught by: a change that fails leaves the old price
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

	#last: Promise<void> = Promise.resolve();

	constructor(store: PriceStore) {
		this.#store = store;
	}

	/** For the page of the article. */
	show(article: string): Promise<number> {
		return this.#cache.get(article, () => this.#store.read(article));
	}

	/** For the owner. */
	change(article: string, cents: number): Promise<void> {
		this.#last = this.#last.then(async () => {
			await this.#store.write(article, cents);
			this.#cache.forget(article);
		});
		return this.#last;
	}
}
