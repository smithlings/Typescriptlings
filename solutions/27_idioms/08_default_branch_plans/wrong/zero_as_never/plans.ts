// Wrong: handles every plan, but still prices an unknown one at 0
// Caught by: a plan added later has no made-up price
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
		default:
			return 0 as never;
	}
}
