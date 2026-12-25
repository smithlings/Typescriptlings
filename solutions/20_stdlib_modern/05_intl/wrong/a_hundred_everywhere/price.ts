// Wrong: divides by 100 in every currency, so 1500 yen become 15
// Caught by: the smallest unit is not a hundredth everywhere
export function formatPrice(amount: number, currency: string, locale: string): string {
	return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount / 100);
}
