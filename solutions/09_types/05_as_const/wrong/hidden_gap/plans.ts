// Wrong: writes the numbers a second time by hand, and a fallback hides the missing plan
// Caught by: every plan has its number of seats
export const PLANS = ["free", "team", "enterprise"] as const;
export type Plan = (typeof PLANS)[number];

export type SeatLimit = 1 | 20 | 500;
const SEATS: Partial<Record<Plan, SeatLimit>> = { free: 1, team: 20 };

export function isPlan(value: string): value is Plan {
	return (PLANS as readonly string[]).includes(value);
}

export function seatsFor(plan: Plan): SeatLimit {
	return SEATS[plan] ?? 1;
}
