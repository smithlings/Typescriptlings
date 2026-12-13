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
	assert.equal(peak, 4, `${peak} resizes ran at once: cap them at the limit`);
	assert.deepEqual(
		thumbs,
		names.map((n) => `thumb-${n}`),
	);
});

test("a limit below 1 is refused", async () => {
	await assert.rejects(
		mapLimit([1], 0, async (x) => x),
		RangeError,
	);
});
