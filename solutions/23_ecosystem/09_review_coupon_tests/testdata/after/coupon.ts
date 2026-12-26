/** What the office can enter for a coupon. */
export interface Coupon {
	/** From 1 to 100. */
	percent: number;
	/** The coupon counts from this total on, in cents. 0 for a coupon that always counts. */
	minimum: number;
	/** The most it can take off, in cents. */
	atMost: number;
}

export interface Line {
	/** The price of one. A packet of seeds can be a gift and cost 0. */
	cents: number;
	count: number;
}

export function total(lines: readonly Line[]): number {
	return lines.reduce((sum, { cents, count }) => sum + cents * count, 0);
}

/** What the coupon takes off, rounded down to a whole cent. */
export function discount(cents: number, { percent, minimum, atMost }: Coupon): number {
	if (cents < minimum) return 0;
	return Math.min(Math.floor((cents * percent) / 100), atMost);
}

/** What the customer pays for a basket, in cents. */
export function priceWith(lines: readonly Line[], coupon: Coupon): number {
	const cents = total(lines);
	return cents - discount(cents, coupon);
}
