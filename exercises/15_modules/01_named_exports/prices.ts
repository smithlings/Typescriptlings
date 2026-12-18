// I AM NOT DONE

// A module shares values with `export`. A default export has no name of its
// own, so every importer picks one, and the same function ends up called
// format, fmt and formatPrice across a codebase. Search, rename and editor
// auto-import then miss half of the call sites. A name given once, in the
// module, stays the same in every file:
//
//	export const TAX_RATE = 0.25;
//	import { TAX_RATE } from "./tax.ts";
//
// Keep default exports for the few tools that demand one, such as some
// framework config files.
//
// Done when: the test can import `formatPrice` by that name, and it formats
// cents as a price in the given currency, euros by default.
export default function (cents: number, currency = "EUR"): string {
	return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(cents / 100);
}
