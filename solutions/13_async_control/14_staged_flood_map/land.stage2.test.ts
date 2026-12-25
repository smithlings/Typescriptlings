import assert from "node:assert/strict";
import { after, test } from "node:test";
import type { Worker } from "node:worker_threads";
import { shareUnderWater } from "./land.ts";

// Stage 2: whole valleys come in now, and their maps have 80 MB each. While the model
// works, each map is in memory twice: the server has one, and the worker has a copy.
// There is room for one of them. So a call takes the map over: its memory moves to the
// worker without a copy, and once the worker has started, the caller's `heights` has the
// length 0. The caller knows that and does not use the map again. Each map has an
// ArrayBuffer of its own. The answers stay as right as before.

const never = new AbortController().signal;

/** A worker that nobody ends would keep these tests from ending. */
const workers: Worker[] = [];
process.on("worker", (worker) => workers.push(worker));
after(() => Promise.all(workers.map((worker) => worker.terminate())));

test("stage 2: the map moves to the worker and is not copied", async () => {
	const heights = new Uint8Array([0, 1, 2, 3]);
	await shareUnderWater(heights, 2, never);
	assert.equal(heights.length, 0, `the caller still has a map with ${heights.length} fields, so the worker got a second one`);
});

test("stage 2: the share is right for a map that has moved", async () => {
	const share = await shareUnderWater(new Uint8Array([0, 9, 9, 9]), 1, never);
	assert.equal(share, 0.25, `1 of 4 fields is under water, and the share is ${share}`);
});
