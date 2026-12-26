import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import { after, test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import type { Worker } from "node:worker_threads";
import { counted } from "./flood.ts";
import { shareUnderWater } from "./land.ts";

const never = new AbortController().signal;
/** So many hours of rain that the model would compute for weeks. */
const WEEKS = 1e12;

const running = new Set<Worker>();
const exits = new EventEmitter();
process.on("worker", (worker) => {
	running.add(worker);
	worker.once("exit", () => {
		running.delete(worker);
		exits.emit("exit");
	});
});
after(() => Promise.all([...running].map((worker) => worker.terminate())));

interface End {
	end: string;
	/** How many workers of the call were still running when it settled. */
	left: number;
}

/** How a call ends. When all its workers are gone and it does not settle, nothing can settle it any more. */
async function endOf(call: () => Promise<number>): Promise<End> {
	const before = new Set(running);
	const left = (): number => running.difference(before).size;
	const settled = call().then(
		(share) => ({ end: `resolved with ${share}`, left: left() }),
		(error: unknown) => ({ end: `rejected: ${Error.isError(error) ? error.message : String(error)}`, left: left() }),
	);
	const silent = async (): Promise<End> => {
		do await once(exits, "exit");
		while (left() > 0);
		for (let i = 0; i < 20; i++) await turn();
		return { end: "still waiting, and its worker has ended without an answer", left: 0 };
	};
	return Promise.race([settled, silent()]);
}

/** A call for a map with 2 of 4 fields under water. All tests share it. */
let shared: ReturnType<typeof endOf> | undefined;
const goodCall = () => (shared ??= endOf(() => shareUnderWater(new Uint8Array([0, 1, 2, 3]), 2, never)));

/** On the thread of the server, a model that computes for weeks would stop these tests as well. */
async function assertNotHere(): Promise<void> {
	await goodCall();
	assert.equal(counted.maps, 0, "the thread of the server has computed the map itself, and nobody else gets an answer meanwhile");
}

test("the share is right, and the thread of the server has not computed it", async () => {
	assert.equal((await goodCall()).end, "resolved with 0.5");
	await assertNotHere();
});

test("the error of the model reaches the caller", async () => {
	const { end } = await endOf(() => shareUnderWater(new Uint8Array([0, 1, 255]), 2, never));
	assert.match(end, /^rejected: .*field 2 has not been measured/);
});

test("two visitors at the same time get their own answers", async () => {
	const maps = [new Uint8Array([0, 9, 9, 9]), new Uint8Array([0])];
	const ends = await Promise.all(maps.map((heights) => endOf(() => shareUnderWater(heights, 1, never))));
	assert.deepEqual(
		ends.map(({ end }) => end),
		["resolved with 0.25", "resolved with 1"],
	);
});

test("when the promise settles, its worker has ended", async () => {
	await assertNotHere();
	assert.equal((await goodCall()).left, 0, "the answer is there, and its worker is still running");
	const damaged = await endOf(() => shareUnderWater(new Uint8Array([255]), 1, never));
	assert.equal(damaged.left, 0, "the model has thrown, and its worker is still running");
});

test("a visitor who leaves stops the work", { timeout: 30_000 }, async () => {
	await assertNotHere();
	assert.equal((await goodCall()).left, 0, "a worker is still running after its answer, so nothing here would stop it");

	const early = await endOf(() => shareUnderWater(new Uint8Array([1]), 1, AbortSignal.abort()));
	assert.match(early.end, /^rejected/, `the visitor had left before the call, and it ${early.end}`);

	const visit = new AbortController();
	const started = once(process, "worker") as Promise<[Worker]>;
	const call = endOf(() => shareUnderWater(new Uint8Array([1, 2]), WEEKS, visit.signal));
	const [worker] = await started;
	await once(worker, "online");
	visit.abort();
	const { end, left } = await call;
	assert.match(end, /^rejected/);
	assert.equal(left, 0, "the visitor has left, and the worker would go on for weeks");
});
