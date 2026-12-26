import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { checksums } from "./code.ts";

/** Counts how many calls are open at once. */
function gauge() {
	const g = { open: 0, most: 0, enter: async (): Promise<void> => {
		g.most = Math.max(g.most, ++g.open);
		await setImmediate();
		g.open--;
	} };
	return g;
}

test("every file is requested before the first one is done", async () => {
	const g = gauge();
	const paths = Array.from({ length: 2000 }, (_, i) => `p${i}.jpg`);
	const sums = await checksums(paths, async () => (await g.enter(), new Uint8Array(1)));
	assert.equal(sums.size, 2000);
	assert.equal(g.most, 2000);
});
