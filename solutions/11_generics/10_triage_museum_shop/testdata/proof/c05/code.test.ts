import assert from "node:assert/strict";
import { test } from "node:test";
import { nextTour, type Tour } from "./code.ts";

test("the next tour is found, and the plan stays as it is", () => {
	const plan: Tour[] = [
		{ name: "Attic", startsAt: "14:00" },
		{ name: "Garden", startsAt: "09:30" },
		{ name: "Coins", startsAt: "10:00" },
	];
	const before = structuredClone(plan);
	assert.equal(nextTour(plan, "08:00")?.name, "Garden");
	assert.equal(nextTour(plan, "09:30")?.name, "Coins");
	assert.equal(nextTour(plan, "14:00"), undefined);
	assert.deepEqual(plan, before);
});
