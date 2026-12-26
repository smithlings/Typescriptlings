import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { rainPerFarm } from "./code.ts";

/** Counts how many calls are open at once. */
function gauge() {
	const g = { open: 0, most: 0, enter: async (): Promise<void> => {
		g.most = Math.max(g.most, ++g.open);
		await setImmediate();
		g.open--;
	} };
	return g;
}

test("the number of groups is open at once, not their size", async () => {
	const g = gauge();
	const farms = Array.from({ length: 3000 }, (_, i) => `farm ${i}`);
	assert.equal((await rainPerFarm(farms, async () => (await g.enter(), 5))).length, 3000);
	assert.equal(g.most, 150);
});
