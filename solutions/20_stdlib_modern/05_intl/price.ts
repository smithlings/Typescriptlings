// How a price looks depends on the reader: $1,234.56 in the US, 1.234,56 €
// in Germany, ₹1,23,456.78 in India. Hand-built strings with toFixed and a
// currency symbol get the separators, the symbol position and the grouping
// wrong for most of the world. Intl knows them all:
//
//	new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(12.5);
//
// Intl also formats dates, lists ("a, b, and c") and relative times
// ("yesterday"). Building a formatter is slow; in a hot loop, make one and
// reuse it.
//
// TODO:
//  1. Format the price with Intl.NumberFormat for the given locale.
/** Formats a price held in cents (01_basics/05) for a reader in locale. */
export function formatPrice(cents: number, currency: string, locale: string): string {
	return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
}
