// I AM NOT DONE

// A module shares a name with `export`, and another file takes it with
// `import { name } from "./file.ts"`. A default export has no name of its own,
// so every importer picks one. Export by name, except for tools that demand a
// default.
//
// Types are erased before the code runs. Node strips them one file at a
// time, without reading the files they come from, so it cannot tell that an
// imported name is only a type unless the import says so.
// verbatimModuleSyntax, on in this repo, makes the compiler insist on that.
//
// An import statement does a second thing: it runs the module it names, even
// when no value is taken from it. Whatever is left of the statement after the
// types are gone still does that.
//
//	import { type Route } from "./router.ts";
//	import type { Route } from "./router.ts";
//
// feed.ts belongs to the rates team. It connects to the rates feed when it is
// loaded, and that stays so. An invoice only needs to know what a rate looks
// like.
//
// Done when: `invoiceLine` shows an amount in minor units, with a converted
// amount when it gets a rate, and a program that prints invoices opens no
// connection: `opened` in connections.ts stays empty.
import { Currency, toMinorUnits } from "./currency.ts";
import { type Rate } from "./feed.ts";

export function invoiceLine(description: string, amount: number, currency: Currency, rate?: Rate): string {
	const line = `${description}: ${toMinorUnits(amount, currency)} ${currency}`;
	return rate === undefined ? line : `${line} (about ${(amount * rate.value).toFixed(2)} ${rate.to})`;
}
