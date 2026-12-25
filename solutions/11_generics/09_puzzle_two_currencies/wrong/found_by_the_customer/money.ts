// Wrong: add throws, so the mistake compiles and waits for a customer
// Caught by: euros and dollars cannot be added, and the message names both
export type Currency = "EUR" | "USD";

export interface Money {
	currency: Currency;
	cents: number;
}

export function money(currency: Currency, cents: number): Money {
	return { currency, cents };
}

export function add(a: Money, b: Money): Money {
	if (a.currency !== b.currency) throw new Error(`cannot add ${b.currency} to ${a.currency}`);
	return { currency: a.currency, cents: a.cents + b.cents };
}

export function totalOf(list: readonly Money[], currency: Currency): number {
	return list.reduce((sum, amount) => (amount.currency === currency ? sum + amount.cents : sum), 0);
}
