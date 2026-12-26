// I AM NOT DONE

// INC-2290, from the owner of a furniture shop:
//
//	At noon I lowered the price of the oak sofa from 899 to 799 euros. I looked at
//	the page, and it said 799. An hour later a customer calls and reads 899 to me from
//	the same page. I have saved it again and it is right now. It is the third time
//	since summer, never the same article, and only when the shop is busy.
//
// evidence.md has the log of that hour. Read it with prices.ts and cache.ts, then
// fill in PREDICT.md.
//
// Done when: `Prices` keeps these promises, for any `PriceStore`:
//  - once `change` has resolved, everybody who asks with `show` gets what the store has now,
//    also when two people changed the price at the same time.
//  - a visitor who asked before that may still see the old one.
//  - once a visitor got a price, 0 included, the store is not asked again until that
//    article changes.
//  - a read that fails is not remembered. A change that fails leaves the old price.
//  - it can run for months: many changes of one article take no more memory than a few.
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
		await this.#store.write(article, cents);
		this.#cache.forget(article);
	}
}
