// A switch with a default branch still compiles when someone adds a member
// to the union. The new member takes the default, and nothing points at the
// switch that needed a new case.
// TypeScript code lets the compiler list the cases: with every member
// handled, the value left over in default has type never, and a missing
// member becomes a type error at that line.
//
//	let nothing: never; // no value of any type can be assigned to it
//
// Done when: `seatPriceCents` prices every `Plan`, with 4900 for
// `enterprise`, and a member added to `Plan` later cannot fall through to a
// made-up price.
export type Plan = "free" | "starter" | "team" | "enterprise";

export function seatPriceCents(plan: Plan): number {
	switch (plan) {
		case "free":
			return 0;
		case "starter":
			return 800;
		case "team":
			return 1500;
		case "enterprise":
			return 4900;
		default: {
			const unknown: never = plan;
			throw new Error(`no price for plan ${String(unknown)}`);
		}
	}
}
