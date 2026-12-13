// I AM NOT DONE

// A module shares values with `export`. Prefer named exports to a default
// export:
//
//	export function formatPrice(cents: number): string { ... }
//	import { formatPrice } from "./prices.ts";
//
// A default export has no name of its own, so every importer picks one, and
// the same function ends up called format, fmt and formatPrice across a
// codebase. Named exports keep one name everywhere, which makes search,
// rename and editor auto-import work. Use a default only where a tool
// demands it, such as some framework config files.
//
// TODO:
//  1. Turn the default export into a named export called formatPrice.
export default function (cents: number, currency = "EUR"): string {
	return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(cents / 100);
}
