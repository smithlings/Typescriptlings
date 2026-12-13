import assert from "node:assert/strict";
import { test } from "node:test";
import { isPlan, type Plan } from "./plans.ts";

test("known plans are recognised", () => {
	assert.equal(isPlan("team"), true);
	assert.equal(isPlan("gold"), false);
});

test("Plan is the union of the listed plans", () => {
	// @ts-expect-error: "gold" is not a plan
	const p: Plan = "gold";
	void p;
});
