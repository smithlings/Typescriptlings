// Wrong: totalOf adds dollars to the euros
// Caught by: the sums are right
export type Currency = "EUR" | "USD";

export interface Money<C extends Currency> {
	readonly currency: C;
	readonly cents: number;
}

export function money<C extends Currency>(currency: C, cents: number): Money<C> {
	return { currency, cents };
}

// One line for each currency. An amount that can be either fits neither line.
export function add(a: Money<"EUR">, b: Money<"EUR">): Money<"EUR">;
export function add(a: Money<"USD">, b: Money<"USD">): Money<"USD">;
export function add(a: Money<Currency>, b: Money<Currency>): Money<Currency> {
	return { currency: a.currency, cents: a.cents + b.cents };
}

export function totalOf(list: readonly Money<Currency>[], _currency: Currency): number {
	return list.reduce((sum, amount) => sum + amount.cents, 0);
}
