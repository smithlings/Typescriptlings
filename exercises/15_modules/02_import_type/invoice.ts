// I AM NOT DONE

// Types are erased before the code runs. Node strips them one file at a
// time, without reading the files they come from, so it cannot tell that an
// imported name is only a type. It keeps the import, asks the other module at
// runtime for an export that does not exist, and the program crashes at load.
// verbatimModuleSyntax, on in this repo, makes the compiler insist that an
// import of a type says so:
//
//	import type { Route } from "./router.ts";
//
// Done when: invoice.ts type-checks and `invoiceLine` shows an amount in
// minor units with its currency.
import { Currency, Money, toMinorUnits } from "./currency.ts";

export function invoiceLine(description: string, amount: number, currency: Currency): string {
	const money: Money = { minor: toMinorUnits(amount, currency), currency };
	return `${description}: ${money.minor} ${money.currency}`;
}
