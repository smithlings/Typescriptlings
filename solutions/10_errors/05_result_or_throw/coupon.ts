// Not every failure is exceptional. A user typing an expired coupon code is
// normal use; the checkout page must show why. Return those failures as
// values, in a union the compiler makes the caller handle:
//
//	type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
//
// Keep throw for bugs and for failures nobody nearby can fix (the database
// is down). A rule of thumb: if the UI shows the reason to the user, return
// it; if only a developer can act on it, throw it.
//
// TODO:
//  1. Return the expected failures as { ok: false, error } values instead of
//     throwing.
//  2. Keep the throw for the programming error.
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
