import assert from "node:assert/strict";
import { test } from "node:test";
import { rateAll } from "./code.ts";

test("a timer has to wait for the whole run", async () => {
	let timerRan = false;
	setTimeout(() => {
		timerRan = true;
	}, 0);
	const start = performance.now();
	const pictures = Array.from({ length: 1000 }, (_, i) => String(i));
	await rateAll(pictures, () => {
		const end = performance.now() + 0.05;
		while (performance.now() < end);
		return 1;
	});
	assert.ok(performance.now() - start > 20);
	assert.equal(timerRan, false);
});
