// Wrong: takes the currency from the first amount only, so two unknown amounts can be added
// Caught by: an amount whose currency nobody knows cannot be added
export type Currency = "EUR" | "USD";

export interface Money<C extends Currency> {
	readonly currency: C;
	readonly cents: number;
}

export function money<C extends Currency>(currency: C, cents: number): Money<C> {
	return { currency, cents };
}

export function add<C extends Currency>(a: Money<C>, b: Money<NoInfer<C>>): Money<C> {
	return { currency: a.currency, cents: a.cents + b.cents };
}

export function totalOf(list: readonly Money<Currency>[], currency: Currency): number {
	return list.reduce((sum, amount) => (amount.currency === currency ? sum + amount.cents : sum), 0);
}
