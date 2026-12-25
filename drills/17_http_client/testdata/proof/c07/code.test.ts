import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { setPrices } from "./code.ts";

/** Counts how many calls are open at once. */
function gauge() {
	const g = { open: 0, most: 0, enter: async (): Promise<void> => {
		g.most = Math.max(g.most, ++g.open);
		await setImmediate();
		g.open--;
	} };
	return g;
}

test("never more than ten at once", async () => {
	const g = gauge();
	const queue: (() => void)[] = [];
	let running = 0;
	const slots = {
		run: async <T>(work: () => Promise<T>): Promise<T> => {
			if (running >= 10) await new Promise<void>((resolve) => queue.push(resolve));
			else running++;
			try {
				return await work();
			} finally {
				const next = queue.shift();
				if (next === undefined) running--;
				else next();
			}
		},
	};
	const parts = Array.from({ length: 20_000 }, (_, i) => ({ id: `p${i}`, cents: 5 }));
	assert.equal(await setPrices(parts, slots, () => g.enter()), 20_000);
	assert.equal(g.most, 10);
});

test("a failed request ends the program, with most of the queue not started", () => {
	const run = spawnSync(process.execPath, [join(import.meta.dirname, "failing.mjs")], { encoding: "utf8" });
	assert.equal(run.status, 1);
	assert.match(run.stderr, /Error: refused/);
	assert.ok(Number(run.stdout) < 100, `${run.stdout} requests started`);
});
