import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { type PersonHours, type TimeTracker, weeklyHours } from "./payroll.ts";

/** A tracker whose answers wait until the test releases them. */
function slowTracker(hours: Record<string, number>) {
	const waiting: { person: string; release: () => void }[] = [];
	let inFlight = 0;
	let peak = 0;
	const tracker: TimeTracker = {
		hoursLogged(person) {
			inFlight++;
			peak = Math.max(peak, inFlight);
			const { promise, resolve, reject } = Promise.withResolvers<number>();
			waiting.push({
				person,
				release: () => {
					inFlight--;
					const h = hours[person];
					if (h === undefined) reject(new Error(`tracker: no timesheet for ${person}`));
					else resolve(h);
				},
			});
			return promise;
		},
	};
	return { tracker, waiting, peak: () => peak };
}

const staff = ["Ada", "Grace", "Linus", "Barbara", "Ken"];
const logged = { Ada: 38, Grace: 40, Linus: 12.5, Barbara: 40, Ken: 32 };

test("every request is out before any answer comes back", async () => {
	for (const count of [2, 5]) {
		const fake = slowTracker(logged);
		const summary = weeklyHours(fake.tracker, staff.slice(0, count), "2026-W51");
		await setImmediate();
		assert.equal(
			fake.waiting.length,
			count,
			`${fake.waiting.length} of ${count} requests were sent before the first answer; each one waited for the one before`,
		);
		for (const w of fake.waiting.toReversed()) w.release();
		await summary;
		assert.equal(fake.peak(), count);
	}
});

test("lines follow the staff list, whatever order the answers arrive in", async () => {
	const fake = slowTracker(logged);
	const summary = weeklyHours(fake.tracker, staff, "2026-W51");
	for (let i = 0; i < 10 && fake.waiting.length < staff.length; i++) {
		await setImmediate();
		fake.waiting.at(-1)?.release();
	}
	for (const w of fake.waiting.toReversed()) w.release();
	const expected: PersonHours[] = staff.map((person) => ({ person, hours: logged[person as keyof typeof logged] }));
	assert.deepEqual(await summary, { lines: expected, total: 162.5 });
});

test("an empty staff list is an empty summary", async () => {
	assert.deepEqual(await weeklyHours(slowTracker({}).tracker, [], "2026-W51"), { lines: [], total: 0 });
});

test("a failed request fails the summary", async () => {
	const fake = slowTracker({ Ada: 38 });
	const summary = weeklyHours(fake.tracker, ["Ada", "Mallory"], "2026-W51");
	const failed = assert.rejects(summary, /no timesheet for Mallory/);
	for (let i = 0; i < 10; i++) {
		await setImmediate();
		for (const w of fake.waiting.splice(0)) w.release();
	}
	await failed;
});
