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

/** The rate of a currency, or undefined if the partner does not know it. */
const rateOf = (table: Table | undefined, currency: string): number | undefined =>
	table !== undefined && Object.hasOwn(table, currency) ? table[currency] : undefined;

export class PriceTags {
	readonly #parts: Parts;
	#last: Rates | undefined;
	#asking: Promise<Table | undefined> | undefined;

	constructor(parts: Parts) {
		this.#parts = parts;
	}

	async label(euroCents: number, currency: string): Promise<string> {
		const rate = rateOf(await this.#rates(), currency);
		return rate === undefined ? `${amount(euroCents, 1)} EUR` : `${amount(euroCents, rate)} ${currency}`;
	}

	/** What the card is charged, in hundredths of the currency. */
	async charge(euroCents: number, currency: string): Promise<number> {
		const rate = rateOf(await this.#rates(), currency);
		if (rate === undefined) throw new Error(`no rate for ${currency} from the last hour, please pay in EUR`);
		return Math.round(euroCents * rate);
	}

	/** The rates of the last hour, or undefined if there are none. */
	async #rates(): Promise<Table | undefined> {
		if (this.#last !== undefined && this.#parts.now() - this.#last.at <= HOUR) return this.#last.table;
		// A page makes twenty labels at once, and they all wait for the same answer.
		this.#asking ??= this.#ask().finally(() => {
			this.#asking = undefined;
		});
		return this.#asking;
	}

	async #ask(): Promise<Table | undefined> {
		const { ask, now, log } = this.#parts;
		try {
			const table = await ask();
			this.#last = { table, at: now() };
			return table;
		} catch (error) {
			log(error);
			return undefined;
		}
	}
}
