// I AM NOT DONE

// Every name a package exports is a promise: callers will import it, and
// removing or changing it later breaks them. Two places decide what is
// public. The "exports" map in package.json lists the paths callers may
// import, and the entry module lists the names. Keep both small, so the
// internals can change in a patch release.
//
//	"exports": { ".": "./index.ts" }
//	export { parse } from "./internal/parse.ts";
//
// `export *` from an internal module publishes every helper in it, including
// the ones added next year. A "./*" pattern in the map does the same for
// files.
//
// Done when: the package root exports only `invoiceTotal` and `formatTotal`
// (and the `InvoiceLine` type), and no internal file can be imported by path.
import { formatCents, toCents } from "./internal/money.ts";

export * from "./internal/money.ts";

export interface InvoiceLine {
	readonly description: string;
	readonly amount: string;
	readonly quantity: number;
}

export function invoiceTotal(lines: readonly InvoiceLine[]): number {
	return lines.reduce((sum, line) => sum + toCents(line.amount) * line.quantity, 0);
}

export function formatTotal(lines: readonly InvoiceLine[], currency: string): string {
	return formatCents(invoiceTotal(lines), currency);
}
