// I AM NOT DONE

// An array literal widens to string[]. Add `as const` and it stays a readonly
// tuple of literals, which you can turn into a union type. One list then
// drives both the runtime check and the type, and they cannot drift apart:
//
//	const SIZES = ["s", "m", "l"] as const;
//	type Size = (typeof SIZES)[number]; // "s" | "m" | "l"
//
// This replaces enum, which this repo cannot use: enums are not erasable
// syntax, so Node cannot run them by stripping types.
//
// TODO:
//  1. Make PLANS a readonly tuple so Plan is a union of its values.
export const PLANS = ["free", "team", "enterprise"];
export type Plan = (typeof PLANS)[number];

export function isPlan(value: string): value is Plan {
	return (PLANS as readonly string[]).includes(value);
}
