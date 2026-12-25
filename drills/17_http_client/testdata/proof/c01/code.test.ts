import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { missing } from "./code.ts";

/** Counts how many calls are open at once. */
function gauge() {
	const g = { open: 0, most: 0, enter: async (): Promise<void> => {
		g.most = Math.max(g.most, ++g.open);
		await setImmediate();
		g.open--;
	} };
	return g;
}

const order = (n: number) => Array.from({ length: n }, (_, i) => ({ product: `p${i}`, pieces: 2 }));

function service() {
	const g = gauge();
	return async (product: string): Promise<number> => {
		if (g.open >= 50) throw new Error("too many requests");
		await g.enter();
		return product === "p7" ? 1 : 9;
	};
}

test("at most 40 lines: every request is accepted", async () => {
	assert.deepEqual(await missing(order(40), service()), ["p7"]);
});

test("300 lines: the service refuses", async () => {
	await assert.rejects(missing(order(300), service()), /too many requests/);
});
