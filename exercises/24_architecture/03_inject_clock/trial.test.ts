import assert from "node:assert/strict";
import { test } from "node:test";
import { TrialPolicy } from "./trial.ts";

const START = Date.UTC(2026, 0, 1);
const DAY = 24 * 60 * 60 * 1000;

test("the trial is active until the instant it ends", () => {
	let clock = START;
	const policy = new TrialPolicy({ trialDays: 14, now: () => clock });
	assert.equal(policy.isActive(START), true);
	assert.equal(policy.daysLeft(START), 14);
	clock = START + 14 * DAY - 1;
	assert.equal(policy.isActive(START), true, "one millisecond before the end is still inside the trial");
	assert.equal(policy.daysLeft(START), 1);
	clock = START + 14 * DAY;
	assert.equal(policy.isActive(START), false, "the end instant is outside the trial");
	assert.equal(policy.daysLeft(START), 0);
});

test("the default clock is the real time", () => {
	const policy = new TrialPolicy({ trialDays: 14 });
	assert.equal(policy.isActive(Date.now()), true);
	assert.equal(policy.isActive(Date.now() - 15 * DAY), false);
});

test("a trial shorter than one whole day is refused", () => {
	assert.throws(() => new TrialPolicy({ trialDays: 0 }), RangeError);
	assert.throws(() => new TrialPolicy({ trialDays: 1.5 }), RangeError);
});
