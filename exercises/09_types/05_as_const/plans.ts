// I AM NOT DONE

// An array literal widens to string[], so a type taken from it is just
// string. `as const` keeps it a readonly tuple of literals, which can become
// a union type. One list then drives both the runtime check and the type,
// and they cannot drift apart:
//
//	const LIMITS = { free: 3, team: 50 } as const;
//	type Limit = (typeof LIMITS)[keyof typeof LIMITS]; // 3 | 50
//
// This replaces enum, which this repo cannot use: enums are not erasable
// syntax, so Node cannot run them by stripping types.
//
// Done when: `isPlan` recognises the names in `PLANS`, and `Plan` accepts
// only those names.
export const PLANS = ["free", "team", "enterprise"];
export type Plan = (typeof PLANS)[number];

export function isPlan(value: string): value is Plan {
	return (PLANS as readonly string[]).includes(value);
}
