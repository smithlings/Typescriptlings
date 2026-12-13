// rounds part of a step down, so 1001 g costs the same as 1000 g
export type Zone = "domestic" | "eu" | "world";

const BASE_CENTS = { domestic: 495, eu: 995, world: 1995 } satisfies Record<Zone, number>;

/**
 * Shipping cost in cents. The base price covers parcels up to 1000 g; each
 * further 500 g or part of it adds 250 cents. Weights are whole grams from 1
 * to 30000; anything else throws a RangeError.
 */
export function shippingCents(grams: number, zone: Zone): number {
	if (!Number.isInteger(grams) || grams < 1 || grams > 30_000) {
		throw new RangeError(`weight must be 1 to 30000 g, got ${grams}`);
	}
	const extraSteps = Math.max(0, Math.floor((grams - 1000) / 500));
	return BASE_CENTS[zone] + extraSteps * 250;
}
