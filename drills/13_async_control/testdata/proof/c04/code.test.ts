import assert from "node:assert/strict";
import { test } from "node:test";
import { shrink } from "./code.ts";

const photo = { width: 400, height: 400, grey: new Uint8Array(160_000).fill(7) };

test("in the night program the result is all that counts", () => {
	const small = shrink(photo, 4);
	assert.equal(small.grey.length, 10_000);
	assert.ok(small.grey.every((g) => g === 7));
});

test("in the website nothing else runs until it returns", async () => {
	let served = false;
	setImmediate(() => {
		served = true;
	});
	const end = performance.now() + 50;
	while (performance.now() < end) shrink(photo, 4);
	assert.equal(served, false);
});
