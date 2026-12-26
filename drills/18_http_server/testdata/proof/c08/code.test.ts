import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { salesPerRegion } from "./code.ts";

/** Counts how many calls are open at once. */
function gauge() {
	const g = { open: 0, most: 0, enter: async (): Promise<void> => {
		g.most = Math.max(g.most, ++g.open);
		await setImmediate();
		g.open--;
	} };
	return g;
}

test("960 requests are open at once", async () => {
	const g = gauge();
	const tills = {
		shops: async (region: string) => Array.from({ length: 80 }, (_, i) => `${region}-${i}`),
		sales: async () => (await g.enter(), 1),
	};
	const regions = Array.from({ length: 12 }, (_, i) => `r${i}`);
	assert.deepEqual(await salesPerRegion(tills, regions), regions.map(() => 80));
	assert.equal(g.most, 960);
});
