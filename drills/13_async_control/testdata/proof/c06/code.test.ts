import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { count } from "./code.ts";

/** Counts how many calls are open at once. */
function gauge() {
	const g = { open: 0, most: 0, enter: async (): Promise<void> => {
		g.most = Math.max(g.most, ++g.open);
		await setImmediate();
		g.open--;
	} };
	return g;
}

test("a whole level is open at once", async () => {
	const g = gauge();
	const load = async (id: string) => {
		await g.enter();
		return { text: "", answers: id.length < 5 ? ["a", "b", "c", "d"].map((x) => id + x) : [] };
	};
	assert.equal(await count("x", load), 1 + 4 + 16 + 64 + 256);
	assert.equal(g.most, 256);
});
