import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { weekMenu } from "./code.ts";

/** Counts how many calls are open at once. */
function gauge() {
	const g = { open: 0, most: 0, enter: async (): Promise<void> => {
		g.most = Math.max(g.most, ++g.open);
		await setImmediate();
		g.open--;
	} };
	return g;
}

test("seven requests, all at once", async () => {
	const g = gauge();
	const menu = await weekMenu(async (day) => (await g.enter(), `soup ${day}`));
	assert.equal(menu[6], "sun: soup sun");
	assert.equal(g.most, 7);
});
