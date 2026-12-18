// How a price looks depends on the reader: $1,234.56 in the US, 1.234,56
// with the euro sign after it in Germany, 1,23,456.78 after a rupee sign in
// India. Hand-built strings with toFixed and a
// currency symbol get the separators, the symbol position and the grouping
// wrong for most of the world. Intl knows them all:
//
//	new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(date);
//	new Intl.ListFormat("en", { type: "conjunction" }).format(names);
//
// Intl also formats numbers, currencies and relative times ("yesterday").
// Building a formatter is slow; in a hot loop, make one and reuse it.
//
// Done when: `formatPrice` writes a price held in cents (01_basics/05) the
// way a reader in the given locale expects it, for US, German and Indian
// readers.
/** Formats a price held in cents (01_basics/05) for a reader in locale. */
export function formatPrice(cents: number, currency: string, locale: string): string {
	return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
}
