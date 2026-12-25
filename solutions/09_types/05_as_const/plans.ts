// An array literal widens to string[], so a type taken from it is just
// string. `as const` keeps it a readonly tuple of literals, which can become
// a union type. One list then drives both the runtime check and the type,
// and they cannot drift apart:
//
//	const SIZES = ["s", "m"] as const;
//	type Size = (typeof SIZES)[number]; // "s" | "m"
//
// An annotation does the opposite: the variable gets the type you wrote, and
// what the compiler saw in the value is lost. `satisfies` after a value checks
// it against a type and keeps what is there.
//
// This replaces enum, which this repo cannot use: enums are not erasable
// syntax, so Node cannot run them by stripping types.
//
// Done when: `isPlan` recognises the names in `PLANS`, and `Plan` accepts only
// those. `seatsFor` gives 1 seat for free, 20 for team and 500 for enterprise,
// and `SeatLimit` accepts only those three numbers.
export const PLANS = ["free", "team", "enterprise"] as const;
export type Plan = (typeof PLANS)[number];

const SEATS = { free: 1, team: 20, enterprise: 500 } as const satisfies Record<Plan, number>;
export type SeatLimit = (typeof SEATS)[Plan];

export function isPlan(value: string): value is Plan {
	return (PLANS as readonly string[]).includes(value);
}

export function seatsFor(plan: Plan): SeatLimit {
	return SEATS[plan];
}
