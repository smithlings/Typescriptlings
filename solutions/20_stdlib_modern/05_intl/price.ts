// How a price looks depends on the reader: $1,234.56 in the US, 1.234,56
// with the euro sign after it in Germany, 1,23,456.78 after a rupee sign in
// India. Hand-built strings with toFixed and a
// currency symbol get the separators, the symbol position and the grouping
// wrong for most of the world. Intl knows them all:
//
//	new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(date);
//	new Intl.ListFormat("en", { type: "conjunction" }).format(names);
//	new Intl.DateTimeFormat("fr-FR").resolvedOptions(); // all it has settled on
//
// Intl also formats numbers, currencies and relative times ("yesterday").
// Building a formatter is slow; in a hot loop, make one and reuse it.
//
// Prices are whole numbers of the smallest unit of their currency, as in
// 01_basics/04: cents for dollars and euros, paise for rupees. The shop is about
// to sell in Japan and Kuwait too.
//
// Done when: `formatPrice` writes such a price the way a reader in the given
// locale expects it, in any currency that `Intl` knows.
/** Formats a price held in the smallest unit of its currency for a reader in locale. */
export function formatPrice(amount: number, currency: string, locale: string): string {
	const format = new Intl.NumberFormat(locale, { style: "currency", currency });
	// How many decimals the currency has: 2 for the dollar, 0 for the yen, 3 for the dinar.
	const { maximumFractionDigits = 2 } = format.resolvedOptions();
	return format.format(amount / 10 ** maximumFractionDigits);
}
