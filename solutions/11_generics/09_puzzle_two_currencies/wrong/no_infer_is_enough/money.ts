// Wrong: the first amount decides, and an unknown currency lets euros and dollars in
// Caught by: an amount whose currency nobody knows cannot be added
export type Currency = "EUR" | "USD";
export interface Money<C extends Currency = Currency> { currency: C; cents: number }
export const money = <C extends Currency>(currency: C, cents: number): Money<C> => ({ currency, cents });
export const add = <C extends Currency>(a: Money<C>, b: Money<NoInfer<C>>): Money<C> => ({ currency: a.currency, cents: a.cents + b.cents });
export function totalOf(list: readonly Money[], currency: Currency): number {
	return list.reduce((sum, amount) => (amount.currency === currency ? sum + amount.cents : sum), 0);
}
