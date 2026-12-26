// Wrong: one type parameter for both amounts, and the compiler fills in "EUR" | "USD"
// Caught by: euros and dollars cannot be added, and the message names both
export type Currency = "EUR" | "USD";

export interface Money<C extends Currency> {
	readonly currency: C;
	readonly cents: number;
}

export function money<C extends Currency>(currency: C, cents: number): Money<C> {
	return { currency, cents };
}

export function add<C extends Currency>(a: Money<C>, b: Money<C>): Money<C> {
	return { currency: a.currency, cents: a.cents + b.cents };
}

export function totalOf(list: readonly Money<Currency>[], currency: Currency): number {
	return list.reduce((sum, amount) => (amount.currency === currency ? sum + amount.cents : sum), 0);
}
