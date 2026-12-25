// Sound: the type `One` turns a mix of currencies into never. A third currency needs no new overload
export type Currency = "EUR" | "USD";
export interface Money<C extends Currency = Currency> {
	currency: C;
	cents: number;
}
export const money = <C extends Currency>(currency: C, cents: number): Money<C> => ({ currency, cents });
/** C if it is one currency, never if it is several. */
type One<C, All = C> = C extends unknown ? ([All] extends [C] ? C : never) : never;
export function add<C extends Currency>(a: Money<C> & Money<One<C>>, b: Money<NoInfer<C>>): Money<C> {
	return { currency: a.currency, cents: a.cents + b.cents };
}
export function totalOf(list: readonly Money[], currency: Currency): number {
	return list.reduce((sum, amount) => (amount.currency === currency ? sum + amount.cents : sum), 0);
}
