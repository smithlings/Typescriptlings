import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { remindAt } from "./reminders.ts";

const HOUR = 60 * 60 * 1000;
const START = Date.UTC(2026, 9, 1, 8, 7);

/** A program that starts on 1 October at 8:07. `pass` lets time go by in steps of ten minutes. */
function practice(t: TestContext) {
	t.mock.timers.reset();
	t.mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: START });
	const sent: string[] = [];
	return {
		sent,
		remind: (name: string, hours: number) =>
			remindAt(new Date(START + hours * HOUR), () => sent.push(`${name} after ${days((Date.now() - START) / HOUR)}`)),
		pass: async (hours: number) => {
			for (let i = 0; i < hours * 6; i++) {
				t.mock.timers.tick(HOUR / 6);
				if (i % 6 === 0) await new Promise((resolve) => setImmediate(resolve));
			}
		},
	};
}

/** Such as "41 days", or "41 days and 3 hours". A part of an hour does not count. */
function days(hours: number): string {
	const rest = Math.floor(hours % 24);
	return `${Math.floor(hours / 24)} days${rest === 0 ? "" : ` and ${rest} hours`}`;
}

test("a reminder in 13 days goes out in 13 days", async (t) => {
	const { sent, remind, pass } = practice(t);
	remind("Ms Ito", 13 * 24);
	await pass(13 * 24 - 1);
	assert.deepEqual(sent, [], "an hour before the time");
	await pass(2);
	assert.deepEqual(sent, ["Ms Ito after 13 days"]);
});

test("Mr Okafor's SMS goes out in 41 days, and only once", async (t) => {
	const { sent, remind, pass } = practice(t);
	remind("Mr Okafor", 41 * 24);
	await pass(1);
	assert.deepEqual(sent, [], "one hour after the call to the dentist");
	await pass(41 * 24 - 2);
	assert.deepEqual(sent, [], "an hour before the time");
	await pass(60 * 24);
	assert.deepEqual(sent, ["Mr Okafor after 41 days"]);
});

test("any number of days works, also half a year and a time in the afternoon", async (t) => {
	const { sent, remind, pass } = practice(t);
	for (const [name, hours] of [
		["A", 24 * 24],
		["B", 25 * 24],
		["C", 49 * 24 + 7],
		["D", 183 * 24 + 5],
	] as const)
		remind(name, hours);
	await pass(190 * 24);
	assert.deepEqual(sent, ["A after 24 days", "B after 25 days", "C after 49 days and 7 hours", "D after 183 days and 5 hours"]);
});

test("a reminder can be taken off the list on any day", async (t) => {
	const { sent, remind, pass } = practice(t);
	const [early, late] = [remind("early", 41 * 24), remind("late", 41 * 24)];
	remind("Mr Okafor", 41 * 24);
	early();
	await pass(30 * 24);
	late();
	await pass(20 * 24);
	assert.deepEqual(sent, ["Mr Okafor after 41 days"]);
});

test("a reminder that is not a whole number of hours away", async (t) => {
	const { sent, remind, pass } = practice(t);
	const minutes = [85, 90, 42 * 24 * 60 + 25];
	const times: number[] = [];
	for (const wait of minutes) remindAt(new Date(START + wait * 60_000), () => times.push(Math.round((Date.now() - START) / 60_000)));
	remind("Ms Ito", 13 * 24);
	await pass(43 * 24);
	assert.equal(times.length, 3);
	for (const [i, wait] of minutes.entries()) {
		const late = (times[i] ?? 0) - wait;
		assert.ok(
			late >= 0 && late <= 60,
			`the one in ${wait} minutes went out ${late < 0 ? `${-late} minutes early` : `${late} minutes late`}`,
		);
	}
	assert.equal(sent.length, 1);
});

test("a time that is over already is sent at once", async (t) => {
	const { sent, remind, pass } = practice(t);
	remind("yesterday", -24);
	remind("ten minutes ago", -1 / 6);
	remind("now", 0);
	t.mock.timers.tick(1000);
	assert.equal(sent.length, 3, "one second later");
	await pass(48);
	assert.equal(sent.length, 3, "it was sent again");
});
