// I AM NOT DONE

// Types are erased before the code runs, so an import that brings in only a
// type must say so:
//
//	import type { Currency } from "./currency.ts";
//	import { type Currency, toMinorUnits } from "./currency.ts"; // mixed
//
// This repo turns on verbatimModuleSyntax, which makes the compiler insist.
// The reason is practical: Node strips types without reading other files,
// so it cannot tell that Currency is only a type. A plain import would ask
// currency.ts at runtime for an export that does not exist, and crash.
//
// TODO:
//  1. Mark the type-only names as types in the import.
import { Currency, Money, toMinorUnits } from "./currency.ts";

export function invoiceLine(description: string, amount: number, currency: Currency): string {
	const money: Money = { minor: toMinorUnits(amount, currency), currency };
	return `${description}: ${money.minor} ${money.currency}`;
}
