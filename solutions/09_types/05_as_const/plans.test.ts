import assert from "node:assert/strict";
import { test } from "node:test";
import { isPlan, PLANS, type Plan, type SeatLimit, seatsFor } from "./plans.ts";

test("known plans are recognised", () => {
	assert.equal(isPlan("team"), true);
	assert.equal(isPlan("gold"), false);
});

test("every plan has its number of seats", () => {
	assert.deepEqual(
		PLANS.map((plan) => [plan, seatsFor(plan)]),
		[
			["free", 1],
			["team", 20],
			["enterprise", 500],
		],
	);
});

test("Plan is the union of the listed plans", () => {
	const plans: Plan[] = ["free", "team", "enterprise"];
	// @ts-expect-error: "gold" is not a plan
	const p: Plan = "gold";
	void [plans, p];
	// @ts-expect-error: so nobody can ask for its seats
	seatsFor("gold");
});

test("SeatLimit is the union of the listed numbers", () => {
	const limits: SeatLimit[] = [1, 20, 500];
	// @ts-expect-error: no plan has 7 seats
	const s: SeatLimit = 7;
	void [limits, s];
});
