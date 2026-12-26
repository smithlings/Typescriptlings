// Not every failure is exceptional. A user typing an expired coupon code is
// normal use, and the checkout page must show why. Thrown, that failure is
// invisible in the function's type, and a page that forgets the try/catch
// answers a typo with a 500.
//
//	type Parsed = { ok: true; value: Date } | { ok: false; error: "empty" | "format" };
//
// A rule of thumb: if the UI shows the reason to the user, the caller should
// receive it as a value; if only a developer can act on it, throw it.
//
// Done when: `applyCoupon` returns the discounted total for a valid `Coupon`,
// returns "unknown" and "expired" as failures the page can show, and throws a
// RangeError for a coupon whose percentOff is out of range.
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
export type CouponError = "unknown" | "expired";

export interface Coupon {
	code: string;
	percentOff: number;
	expiresAt: number;
}

export function applyCoupon(
	coupons: ReadonlyMap<string, Coupon>,
	code: string,
	totalCents: number,
	now: number,
): Result<number, CouponError> {
	const coupon = coupons.get(code.toUpperCase());
	if (coupon === undefined) return { ok: false, error: "unknown" };
	if (now > coupon.expiresAt) return { ok: false, error: "expired" };
	if (coupon.percentOff <= 0 || coupon.percentOff > 100) {
		throw new RangeError(`coupon ${coupon.code} has percentOff ${coupon.percentOff}`);
	}
	return { ok: true, value: Math.round(totalCents * (1 - coupon.percentOff / 100)) };
}
