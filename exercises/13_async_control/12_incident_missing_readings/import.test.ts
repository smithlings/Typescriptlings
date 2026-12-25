import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { importReadings } from "./import.ts";
import { Limiter } from "./limiter.ts";
import type { Ask } from "./reader.ts";

const meters = (count: number): number[] => Array.from({ length: count }, (_, i) => 1001 + i);

/** One night. A "second" of the limiter takes `second` turns of the event loop, and an answer takes one. */
async function night(list: readonly number[], perSecond: number, { second = 20, ask }: { second?: number; ask?: Ask } = {}) {
	const asked: number[] = [];
	const seconds: number[] = [0];
	const saved = new Map<number, number>();
	const log: string[] = [];
	const limiter = new Limiter(perSecond, async () => {
		for (let i = 0; i < second; i++) await setImmediate();
		seconds.push(0);
	});
	await importReadings(list, {
		limiter,
		ask: async (meter) => {
			asked.push(meter);
			seconds.push((seconds.pop() ?? 0) + 1);
			await setImmediate();
			return ask === undefined ? meter * 10 : ask(meter);
		},
		save: (meter, litres) => void saved.set(meter, litres),
		log: (line) => log.push(line),
	});
	return { asked, seconds, saved, log };
}

test("every meter has its reading, with a limit of 12 a second", async () => {
	const list = meters(100);
	const { saved, log } = await night(list, 12);
	assert.deepEqual(
		list.filter((meter) => !saved.has(meter)),
		[],
		"these meters have no reading",
	);
	assert.equal(saved.get(1014), 10_140);
	assert.equal(log.at(-1), "100 of 100 meters saved, 0 errors");
});

test("the partner is asked once for each meter, whatever the limit is", async () => {
	for (const perSecond of [1, 2, 3, 4, 7, 12, 50]) {
		for (const count of [0, 1, 2, 5, 12, 13, 14, 25]) {
			for (const second of [1, 2, 5, 20]) {
				const list = meters(count);
				const { asked, seconds, log } = await night(list, perSecond, { second });
				const label = `${count} meters, ${perSecond} a second`;
				assert.deepEqual(
					asked.toSorted((a, b) => a - b),
					list,
					label,
				);
				assert.ok(Math.max(...seconds) <= perSecond, `${label}: ${Math.max(...seconds)} requests in one second`);
				assert.equal(log.at(-1), `${count} of ${count} meters saved, 0 errors`);
			}
		}
	}
});

test("two meters are read at the same time, and a slow one does not hold up the others", async () => {
	const slow = Promise.withResolvers<number>();
	const started: number[] = [];
	const list = meters(6);
	const running = night(list, 50, {
		ask: (meter) => {
			started.push(meter);
			return meter === 1001 ? slow.promise : Promise.resolve(1);
		},
	});
	for (let i = 0; i < 30; i++) await setImmediate();
	const early = [...started];
	slow.resolve(1);
	await running;
	assert.deepEqual(
		early.toSorted((a, b) => a - b),
		list,
		"1001 was still being read, and only these had been started",
	);

	let open = 0;
	let most = 0;
	await night(list, 50, {
		ask: async () => {
			most = Math.max(most, ++open);
			for (let i = 0; i < 3; i++) await setImmediate();
			return open--;
		},
	});
	assert.equal(most, 2, `${most} at the same time`);
});

test("a time-out is tried again, and three of them are an error", async () => {
	const timeOut = new DOMException("no answer", "TimeoutError");
	const left = new Map([
		[1003, 2],
		[1005, 9],
	]);
	const { asked, saved, log } = await night(meters(8), 12, {
		ask: async (meter) => {
			const times = left.get(meter) ?? 0;
			left.set(meter, times - 1);
			if (times > 0) throw timeOut;
			return meter;
		},
	});
	const count = (meter: number): number => asked.filter((m) => m === meter).length;
	assert.deepEqual([count(1003), count(1005)], [3, 3]);
	assert.deepEqual(
		[...saved.keys()].toSorted((a, b) => a - b),
		[1001, 1002, 1003, 1004, 1006, 1007, 1008],
	);
	assert.equal(log.at(-1), "7 of 8 meters saved, 1 errors");
});

test("the list of the caller stays as it is", async () => {
	const list = meters(5);
	await night(list, 2);
	assert.deepEqual(list, meters(5), "`importReadings` has changed the list that it was given");
});
