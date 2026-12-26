import assert from "node:assert/strict";
import { test } from "node:test";

const seconds = (time: string): number => {
	const [min = 0, sec = 0] = time.split(":").map(Number);
	return min * 60 + sec;
};
const sum = (times: string[]): number => times.map(seconds).reduce((a, b) => a + b);

test("the steps add up, and nearly all of the new time is waiting", () => {
	const april = ["0:05", "0:25", "0:50", "1:35", "0:55"];
	const today = ["16:25", "0:28", "1:02", "2:10", "0:57"];
	assert.equal(sum(april), seconds("3:50"));
	assert.equal(sum(today), seconds("21:02"));
	assert.equal(sum(april.slice(1)), seconds("3:45"));
	assert.equal(sum(today.slice(1)), seconds("4:37"));
	assert.equal(seconds("2:10") - seconds("1:35"), 35);
});

test("the runs of yesterday fill six machines for a working day", () => {
	assert.equal(121 + 203 + 288, 612);
	assert.equal(560 + 930 + 1_330, 2_820);
	const hours = 2_820 / 6 / 60;
	assert.ok(hours > 7.5 && hours < 8, "from 9 until shortly before 17 o'clock on each machine");
	for (const [runs, minutes] of [
		[121, 560],
		[203, 930],
		[288, 1_330],
	] as const) {
		assert.ok(Math.abs(minutes / runs - 277 / 60) < 0.05, "a run without the wait takes 4:37");
	}
});

/** Runs of equal length arrive at random; returns the average wait in minutes. */
function averageWait(perHour: number, machines: number, minutes: number): number {
	let seed = 7;
	const random = () => {
		seed = (seed * 48_271) % 2_147_483_647;
		return seed / 2_147_483_647;
	};
	const free = Array.from({ length: machines }, () => 0);
	let now = 0;
	let waited = 0;
	const runs = 50_000;
	for (let i = 0; i < runs; i++) {
		now += (-Math.log(random()) * 60) / perHour;
		free.sort((a, b) => a - b);
		const start = Math.max(now, free[0] ?? 0);
		waited += start - now;
		free[0] = start + minutes;
	}
	return waited / runs;
}

test("the wait stays small for a long time and then shoots up", () => {
	const half = averageWait(38, 6, 4.62);
	const nearlyFull = averageWait(77, 6, 4.62);
	assert.ok(half < 0.2, `half full: ${half.toFixed(2)} minutes`);
	assert.ok(nearlyFull > 5, `nearly full: ${nearlyFull.toFixed(2)} minutes`);
});
