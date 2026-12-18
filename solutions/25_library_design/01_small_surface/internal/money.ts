// Helpers for the package's own modules. They are not part of the API: the
// rounding rule and the cent parsing may change in any release.
export const ROUNDING = "half-up";

export function toCents(amount: string): number {
	const [whole = "0", fraction = ""] = amount.split(".");
	return Number(whole) * 100 + Number(fraction.padEnd(2, "0").slice(0, 2));
}

export function formatCents(cents: number, currency: string): string {
	return `${(cents / 100).toFixed(2)} ${currency}`;
}
