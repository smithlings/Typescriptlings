// Sound: shows euros while the partner is down. No guest can take an old rate for a new one, but guests from elsewhere have to do the sum themselves
const HOUR = 60 * 60 * 1000;

/** How much of each currency you get for one euro. */
export type Table = Readonly<Record<string, number>>;

export interface Parts {
	ask: () => Promise<Table>;
	now: () => number;
	log: (error: unknown) => void;
}

interface Rates {
	table: Table;
	at: number;
}

const amount = (euroCents: number, rate: number): string => ((euroCents * rate) / 100).toFixed(2);

/** The rate of a currency, or undefined if the partner does not know it. */
const rateOf = (table: Table | undefined, currency: string): number | undefined =>
	table !== undefined && Object.hasOwn(table, currency) ? table[currency] : undefined;

export class PriceTags {
	readonly #parts: Parts;
	#last: Rates | undefined;
	#asking: Promise<void> | undefined;

	constructor(parts: Parts) {
		this.#parts = parts;
	}

	async label(euroCents: number, currency: string): Promise<string> {
		const rates = await this.#rates();
		const rate = rateOf(rates?.table, currency);
		if (rates === undefined || rate === undefined) return `${amount(euroCents, 1)} EUR`;
		return `${amount(euroCents, rate)} ${currency}`;
	}

	/** The newest rates we have. While the partner is down, they can be old. */
	async #rates(): Promise<Rates | undefined> {
		const { now } = this.#parts;
		if (this.#last !== undefined && now() - this.#last.at <= HOUR) return this.#last;
		this.#asking ??= this.#ask().finally(() => {
			this.#asking = undefined;
		});
		await this.#asking;
		return this.#last !== undefined && now() - this.#last.at <= HOUR ? this.#last : undefined;
	}

	async #ask(): Promise<void> {
		const { ask, now, log } = this.#parts;
		try {
			this.#last = { table: await ask(), at: now() };
		} catch (error) {
			log(error);
		}
	}
}
