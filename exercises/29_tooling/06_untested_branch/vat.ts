// I AM NOT DONE

// A finance reviewer asks which VAT rules the tests never exercise, before
// signing off a release. vat.test.ts has a long table of cases and all of
// them pass, so reading the table against the code by eye is the slow way.
// A machine can record which lines and branches of vat.ts the tests ran;
// ask it, rather than reading.
//
// Done when: a file named ANSWER next to this one holds the country code
// (such as FR) whose rule in `vatCents` has a path that no test runs for
// any `Sale`.

export interface Sale {
	country: string;
	cents: number;
	business: boolean;
	/** For DE: books and food get the reduced rate. */
	reduced?: boolean;
}

/** VAT in cents for one sale, rounded half up. */
export function vatCents(sale: Sale): number {
	const rate = rateFor(sale);
	return Math.round((sale.cents * rate) / 100);
}

function rateFor(sale: Sale): number {
	switch (sale.country) {
		case "DE":
			if (sale.business) return 0;
			return sale.reduced === true ? 7 : 19;
		case "FR":
			return sale.business ? 0 : 20;
		case "NL":
			return sale.business ? 0 : 21;
		case "AT":
			if (sale.business) {
				return 0;
			}
			return 20;
		case "NO":
			if (sale.cents < 3000_00) {
				return 0;
			}
			if (sale.business) {
				return 0;
			}
			return 25;
		case "CH":
			if (sale.cents < 1000_00) return 0;
			return sale.business ? 0 : 8.1;
		case "PL":
			return sale.business ? 0 : 23;
		case "SE":
			if (sale.business) return 0;
			return 25;
		case "GB":
			if (sale.cents <= 135_00) return 20;
			return sale.business ? 0 : 20;
		default:
			return 0;
	}
}
