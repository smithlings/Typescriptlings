export type Currency = "EUR" | "USD" | "JPY";

export interface Money {
	minor: number;
	currency: Currency;
}

const DECIMALS = { EUR: 2, USD: 2, JPY: 0 } satisfies Record<Currency, number>;

/** Converts an amount in major units (12.5 euros) to minor units (1250 cents). */
export function toMinorUnits(amount: number, currency: Currency): number {
	return Math.round(amount * 10 ** DECIMALS[currency]);
}
