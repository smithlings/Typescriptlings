// Wrong: has one exception for the yen, and the dinar costs ten times as much
// Caught by: the smallest unit is not a hundredth everywhere
export function formatPrice(amount: number, currency: string, locale: string): string {
	return new Intl.NumberFormat(locale, { style: "currency", currency }).format(currency === "JPY" ? amount : amount / 100);
}
