import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { mapLimit } from "./thumbnails.ts";

test("no more than limit calls run at once, and results keep their order", async () => {
	let running = 0;
	let peak = 0;
	const resize = async (name: string): Promise<string> => {
		running++;
		peak = Math.max(peak, running);
		await setImmediate();
		running--;
		return `thumb-${name}`;
	};
	const names = Array.from({ length: 50 }, (_, i) => `img${i}.jpg`);
	const thumbs = await mapLimit(names, 4, resize);
	assert.equal(peak, 4, `${peak} resizes ran at once, want 4 (the limit)`);
	assert.deepEqual(
		thumbs,
		names.map((n) => `thumb-${n}`),
	);
});

test("the next call starts as soon as one finishes, even while another is slow", async () => {
	const slow = Promise.withResolvers<void>();
	const started: string[] = [];
	const thumbs = mapLimit(["huge.jpg", "a.jpg", "b.jpg", "c.jpg"], 2, async (name) => {
		started.push(name);
		if (name === "huge.jpg") await slow.promise;
		return `thumb-${name}`;
	});
	for (let i = 0; i < 10; i++) await setImmediate();
	const startedEarly = [...started];
	slow.resolve();
	await thumbs;
	assert.deepEqual(
		startedEarly,
		["huge.jpg", "a.jpg", "b.jpg", "c.jpg"],
		"huge.jpg was still being resized, and only these had been started; the limit is 2",
	);
});

test("a limit below 1 is refused", async () => {
	await assert.rejects(
		mapLimit([1], 0, async (x) => x),
		RangeError,
	);
});
