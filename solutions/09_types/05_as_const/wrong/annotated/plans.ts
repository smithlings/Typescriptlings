// Wrong: annotates the seats with Record<Plan, number>, which forgets the numbers
// Caught by: plans.test.ts TS2578
export const PLANS = ["free", "team", "enterprise"] as const;
export type Plan = (typeof PLANS)[number];

const SEATS: Record<Plan, number> = { free: 1, team: 20, enterprise: 500 };
export type SeatLimit = (typeof SEATS)[Plan];

export function isPlan(value: string): value is Plan {
	return (PLANS as readonly string[]).includes(value);
}

export function seatsFor(plan: Plan): SeatLimit {
	return SEATS[plan];
}
