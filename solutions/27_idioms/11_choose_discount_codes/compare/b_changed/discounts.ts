// A discount code takes money off a cart, never more than the cart is worth,
// and a code the shop does not know takes off nothing. Codes are typed by
// staff at the till, so they are compared without regard to case.
//
//	discountCents(4000, "welcome10") // 400
//
// Done when: `discountCents` gives the right discount for every code, and
// never one bigger than the cart.
type Rule =
	{ readonly kind: "percent"; readonly percent: number; readonly maxCents?: number } | { readonly kind: "flat"; readonly cents: number };

const RULES: Readonly<Record<string, Rule>> = {
	WELCOME10: { kind: "percent", percent: 10 },
	FLAT5: { kind: "flat", cents: 500 },
	HALFOFF: { kind: "percent", percent: 50 },
	SPRING: { kind: "percent", percent: 15, maxCents: 2000 },
};

function apply(rule: Rule, cartCents: number): number {
	switch (rule.kind) {
		case "percent":
			return Math.min(Math.round((cartCents * rule.percent) / 100), rule.maxCents ?? Number.POSITIVE_INFINITY);
		case "flat":
			return Math.min(rule.cents, cartCents);
	}
}

export function discountCents(cartCents: number, code: string): number {
	const rule = RULES[code.toUpperCase()];
	return rule === undefined ? 0 : apply(rule, cartCents);
}
