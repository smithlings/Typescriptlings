// A discount code takes money off a cart, never more than the cart is worth,
// and a code the shop does not know takes off nothing. Codes are typed by
// staff at the till, so they are compared without regard to case.
//
//	discountCents(4000, "welcome10") // 400
//
// Done when: `discountCents` gives the right discount for every code, and
// never one bigger than the cart.
export function discountCents(cartCents: number, code: string): number {
	switch (code.toUpperCase()) {
		case "WELCOME10":
			return Math.round(cartCents * 0.1);
		case "FLAT5":
			return Math.min(500, cartCents);
		case "SPRING":
			return Math.min(Math.round(cartCents * 0.15), 2000);
		case "HALFOFF":
			return Math.round(cartCents * 0.5);
		default:
			return 0;
	}
}
