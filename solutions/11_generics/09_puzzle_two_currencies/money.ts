// "Euros and dollars can never be added, and the colleague who tries reads why."
//
// A travel agency books hotels in Bonn and in Boston. A month ago a trip cost
// 412.00 and nobody could say of what. The two amounts had been added
// where the type said only `cents: number`.
//
// Some amounts are written in the code. Others come from the database, and there the
// currency is only known when the program runs.
//
// How the types look is up to you.
//
// Done when:
//  - `money("EUR", 500)` makes an amount with the fields `currency` and `cents`.
//    It also takes a currency that is only known as "EUR" | "USD".
//  - `add` adds two amounts of the same currency, and the result can be added again.
//  - every call of `add` that could mix the two currencies does not compile, also
//    with entries of a mixed list. For euros and dollars written in the
//    code, the message has both names.
//  - `totalOf(list, "EUR")` returns the cents of all euros in a mixed list.
//  - your code has no `any`, no `as` and no `!`.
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

export function totalOf(list: readonly Money<Currency>[], currency: Currency): number {
	return list.reduce((sum, amount) => (amount.currency === currency ? sum + amount.cents : sum), 0);
}
