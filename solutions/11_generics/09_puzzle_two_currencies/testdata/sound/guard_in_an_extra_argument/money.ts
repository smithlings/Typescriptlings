// Sound: a mixed amount asks for one more argument that nobody can give. A third currency needs no new overload
export type Currency = "EUR" | "USD";
export interface Money<C extends Currency = Currency> {
	currency: C;
	cents: number;
}
export const money = <C extends Currency>(currency: C, cents: number): Money<C> => ({ currency, cents });
type IsUnion<C, All = C> = C extends unknown ? ([All] extends [C] ? false : true) : never;
/** Several currencies are refused by asking for a second argument that nobody can give. */
export function add<A extends Currency, B extends A>(
	a: Money<A>,
	b: Money<B>,
	..._mixed: true extends IsUnion<A> ? [never] : []
): Money<A> {
	return { currency: a.currency, cents: a.cents + b.cents };
}
export function totalOf(list: readonly Money[], currency: Currency): number {
	return list.reduce((sum, amount) => (amount.currency === currency ? sum + amount.cents : sum), 0);
}
