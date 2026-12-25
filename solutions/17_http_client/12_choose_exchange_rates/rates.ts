// A travel site shows hotel prices in euros and, for guests from elsewhere, in
// their own currency. The rates come from a partner, and a few minutes each week
// the partner does not answer. This is a judging exercise: once it passes, the
// runner shows you two designs of this module and asks which you would rather change.
//
// In August the partner was down for two days. The site went on showing dollars as
// if nothing had happened, and guests complained at the desk of their hotel.
//
// Done when: `PriceTags`, made from `Parts`, gives a `label` that nobody can
// misunderstand:
//  - "108.50 USD" with a rate from the last hour. A `Table` is asked for at most
//    once in that time, as long as the partner answers, also when a page needs
//    twenty labels at once
//  - if the partner fails and there is no such rate, either "108.50 USD (rate from
//    2026-08-03 09:05 UTC)" with the last rate, or the price in euros, "100.00 EUR".
//    You decide which. The next label asks the partner again
//  - "100.00 EUR" for a currency that the partner does not know. The currency comes
//    from the address of the page, so it can be any text
//  - `log` gets each error of the partner once, and a label never fails because of it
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
