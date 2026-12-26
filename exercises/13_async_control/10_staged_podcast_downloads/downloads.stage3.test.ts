import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { Downloads } from "./downloads.ts";
import { Network } from "./network.ts";

interface Shown {
	episode: string;
	state: string;
	file?: string;
}

// Stage 3: the app has one signal for each window, and it aborts when the window
// closes. `start(episodes, { signal })` then cancels what is not finished and still
// resolves, because the page "My episodes" shows the results. The small x goes on
// working, and `start` without a signal does too.
//
// Each window has its own list with its own three places. An episode can be in the
// lists of two windows, and a tap on its x stops it in both. A window can stay open
// for days, so a list that is finished leaves nothing behind on the signal.
interface WithSignal {
	start(episodes: readonly string[], options?: { signal?: AbortSignal }): Promise<Shown[]>;
	cancel(episode: string): void;
}
const downloads = (net: Network): WithSignal => new Downloads(net.load) as unknown as WithSignal;

/** Lets everything happen that can happen without the network. */
async function settle(): Promise<void> {
	for (let i = 0; i < 20; i++) await turn();
}

/** Results in short, such as "a done a.mp3" and "b failed". */
const short = (results: readonly Shown[]): string[] =>
	results.map((result) => [result.episode, result.state, "file" in result ? result.file : ""].join(" ").trim());

/** Fails with a message when the promise does not settle without the network. */
async function now<T>(promise: Promise<T>): Promise<T> {
	const late = settle().then(() => assert.fail("everything is cancelled, and start still waits"));
	return Promise.race([promise, late]);
}

test("stage 3: closing the window stops what runs and what waits", async () => {
	const net = new Network();
	const window = new AbortController();
	const all = downloads(net).start(["a", "b", "c", "d", "e", "f"], { signal: window.signal });
	await settle();
	net.finish("b");
	net.break("c");
	await settle();
	window.abort();
	const results = await now(all);
	assert.deepEqual(short(results), ["a cancelled", "b done b.mp3", "c failed", "d cancelled", "e cancelled", "f cancelled"]);
	assert.deepEqual(net.running(), [], "these are still being loaded");
	assert.deepEqual(net.started, ["a", "b", "c", "d", "e"], "f was waiting and must not begin");
});

test("stage 3: a window that is closed already loads nothing", async () => {
	const net = new Network();
	const all = downloads(net).start(["a", "b"], { signal: AbortSignal.abort() });
	assert.deepEqual(short(await now(all)), ["a cancelled", "b cancelled"]);
	assert.deepEqual(net.started, []);
});

test("stage 3: the small x stops one episode and not the window", async () => {
	const net = new Network();
	const queue = downloads(net);
	const window = new AbortController();
	const all = queue.start(["a", "b", "c", "d"], { signal: window.signal });
	await settle();
	queue.cancel("a");
	await settle();
	assert.deepEqual(net.running(), ["b", "c", "d"]);
	assert.equal(window.signal.aborted, false);
	net.finish("b", "c", "d");
	assert.deepEqual(short(await all), ["a cancelled", "b done b.mp3", "c done c.mp3", "d done d.mp3"]);
});

test("stage 3: one window closes, and the list of another goes on", async () => {
	const net = new Network();
	const queue = downloads(net);
	const window = new AbortController();
	const closed = queue.start(["a"], { signal: window.signal });
	const other = queue.start(["b"]);
	await settle();
	window.abort();
	assert.deepEqual(short(await now(closed)), ["a cancelled"]);
	assert.deepEqual(net.running(), ["b"]);
	net.finish("b");
	assert.deepEqual(short(await other), ["b done b.mp3"]);
});

test("stage 3: the x stops an episode in the lists of both windows", async () => {
	const net = new Network();
	const queue = downloads(net);
	const one = queue.start(["a", "b"], { signal: new AbortController().signal });
	const two = queue.start(["a"], { signal: new AbortController().signal });
	await settle();
	queue.cancel("a");
	assert.deepEqual(short(await now(two)), ["a cancelled"], "the window that asked last");
	net.finish("b");
	assert.deepEqual(short(await now(one)), ["a cancelled", "b done b.mp3"], "the window that asked first");
});

test("stage 3: a finished list leaves nothing on the signal of the window", async () => {
	const net = new Network();
	const queue = downloads(net);
	const window = new AbortController();
	const ends: [string, () => void][] = [
		["is done", () => net.finish("a")],
		["has failed", () => net.break("a")],
		["was cancelled with its x", () => queue.cancel("a")],
	];
	for (const [how, end] of ends) {
		const all = queue.start(["a"], { signal: window.signal });
		await settle();
		end();
		await all;
		const left = getEventListeners(window.signal, "abort").length;
		assert.equal(left, 0, `the only episode of the list ${how}, and ${left} listeners wait for the window to close`);
	}
	await queue.start([], { signal: window.signal });
	assert.equal(getEventListeners(window.signal, "abort").length, 0, "a list without episodes is finished at once");
});
