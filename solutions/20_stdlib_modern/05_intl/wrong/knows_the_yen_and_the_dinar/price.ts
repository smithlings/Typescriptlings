// Wrong: a list by hand with the currencies of today, and the next country is missing in it
// Caught by: no currency loses a digit or gets one more
const DECIMALS: Record<string, number> = { JPY: 0, KWD: 3 };
export function formatPrice(amount: number, currency: string, locale: string): string {
	return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount / 10 ** (DECIMALS[currency] ?? 2));
}
