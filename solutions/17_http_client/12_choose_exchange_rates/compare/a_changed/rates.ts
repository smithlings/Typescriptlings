const HOUR = 60 * 60 * 1000;

/** How much of each currency you get for one euro. All of them have two decimals: no yen. */
export type Table = Readonly<Record<string, number>>;

export interface Parts {
	/** Rejects by itself if the partner takes longer than five seconds. */
	ask: () => Promise<Table>;
	now: () => number;
	log: (error: unknown) => void;
}

interface Rates {
	table: Table;
	at: number;
}

const amount = (euroCents: number, rate: number): string => ((euroCents * rate) / 100).toFixed(2);

const minute = (at: number): string => `${new Date(at).toISOString().slice(0, 16).replace("T", " ")} UTC`;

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
		const label = `${amount(euroCents, rate)} ${currency}`;
		return this.#parts.now() - rates.at <= HOUR ? label : `${label} (rate from ${minute(rates.at)})`;
	}

	/** What the card is charged, in hundredths of the currency. */
	async charge(euroCents: number, currency: string): Promise<number> {
		const rates = await this.#rates();
		const rate = rateOf(rates?.table, currency);
		// These rates can be days old, which is fine for a label and not for a card.
		if (rates === undefined || rate === undefined || this.#parts.now() - rates.at > HOUR) {
			throw new Error(`no rate for ${currency} from the last hour, please pay in EUR`);
		}
		return Math.round(euroCents * rate);
	}

	/** The newest rates we have. While the partner is down, they can be old. */
	async #rates(): Promise<Rates | undefined> {
		if (this.#last !== undefined && this.#parts.now() - this.#last.at <= HOUR) return this.#last;
		// A page makes twenty labels at once, and they all wait for the same answer.
		this.#asking ??= this.#ask().finally(() => {
			this.#asking = undefined;
		});
		await this.#asking;
		return this.#last;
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
