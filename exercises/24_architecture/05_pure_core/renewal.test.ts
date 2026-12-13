import assert from "node:assert/strict";
import { test } from "node:test";
import { type Decision, decide, renew, type Subscription } from "./renewal.ts";

const RENEWS = 1_000_000;
const sub = (status: Subscription["status"], failedCharges: number): Subscription => ({
	id: "sub_1",
	status,
	renewsAt: RENEWS,
	failedCharges,
});

test("decide follows its table, row by row, at the edges", () => {
	const rows: [Subscription, number, Decision][] = [
		[sub("canceled", 0), RENEWS, "skip"],
		[sub("canceled", 5), RENEWS, "skip"],
		[sub("active", 3), RENEWS - 1, "cancel"],
		[sub("past_due", 3), RENEWS, "cancel"],
		[sub("past_due", 2), RENEWS, "charge"],
		[sub("active", 0), RENEWS - 1, "skip"],
		[sub("active", 0), RENEWS, "charge"],
		[sub("active", 0), RENEWS + 1, "charge"],
	];
	for (const [s, now, want] of rows) {
		assert.equal(
			decide(s, now),
			want,
			`${s.status} with ${s.failedCharges} failed charges at renewsAt${now - RENEWS >= 0 ? "+" : ""}${now - RENEWS}`,
		);
	}
});

function shell(start: Subscription, paid: boolean): { saved: Subscription[]; run: () => Promise<Decision> } {
	const saved: Subscription[] = [];
	return {
		saved,
		run: () =>
			renew(start.id, {
				load: async () => start,
				charge: async () => paid,
				save: async (s) => void saved.push(s),
				now: () => RENEWS,
			}),
	};
}

test("a successful charge pushes the renewal date on and clears failures", async () => {
	const { saved, run } = shell(sub("past_due", 2), true);
	assert.equal(await run(), "charge");
	assert.deepEqual(saved, [{ id: "sub_1", status: "active", renewsAt: RENEWS + 30 * 24 * 60 * 60 * 1000, failedCharges: 0 }]);
});

test("a failed charge counts against the subscription", async () => {
	const { saved, run } = shell(sub("active", 0), false);
	await run();
	assert.deepEqual(saved, [{ id: "sub_1", status: "past_due", renewsAt: RENEWS, failedCharges: 1 }]);
});
