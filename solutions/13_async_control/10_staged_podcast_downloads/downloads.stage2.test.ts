import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { Downloads } from "./downloads.ts";
import { Network } from "./network.ts";

interface Shown {
	episode: string;
	state: string;
	file?: string;
}

// Stage 2: every episode in the list gets a small x. A tap on it calls
// `cancel(episode)`, and the result of that episode has the state "cancelled". If
// it is being loaded, it stops, and its place is free; if it waits, it never
// begins. A tap that comes after the end changes nothing, now or later. The user
// can start the same episode again right after the tap.
// The cast lets this file compile before your class has the method.
interface WithCancel {
	start(episodes: readonly string[]): Promise<Shown[]>;
	cancel(episode: string): void;
}
const downloads = (net: Network): WithCancel => new Downloads(net.load) as unknown as WithCancel;

/** Lets everything happen that can happen without the network. */
async function settle(): Promise<void> {
	for (let i = 0; i < 20; i++) await turn();
}

/** Results in short, such as "a done a.mp3" and "b failed". */
const short = (results: readonly Shown[]): string[] =>
	results.map((result) => [result.episode, result.state, "file" in result ? result.file : ""].join(" ").trim());

test("stage 2: cancelling one that is being loaded leaves the others alone", async () => {
	const net = new Network();
	const queue = downloads(net);
	const all = queue.start(["a", "b", "c", "d"]);
	await settle();
	queue.cancel("b");
	await settle();
	assert.deepEqual(net.running(), ["a", "c", "d"], "b was cancelled, so it stops and d takes its place");
	net.finish("a", "c", "d");
	assert.deepEqual(short(await all), ["a done a.mp3", "b cancelled", "c done c.mp3", "d done d.mp3"]);
});

test("stage 2: a waiting episode that is cancelled is never loaded", async () => {
	const net = new Network();
	const queue = downloads(net);
	const all = queue.start(["a", "b", "c", "d", "e"]);
	await settle();
	queue.cancel("d");
	net.finish("a");
	await settle();
	assert.deepEqual(net.started, ["a", "b", "c", "e"]);
	net.finish("b", "c", "e");
	assert.deepEqual(short(await all), ["a done a.mp3", "b done b.mp3", "c done c.mp3", "d cancelled", "e done e.mp3"]);
});

test("stage 2: a failure is still a failure", async () => {
	const net = new Network();
	const queue = downloads(net);
	const all = queue.start(["a", "b", "c"]);
	await settle();
	queue.cancel("a");
	net.break("b");
	net.finish("c");
	assert.deepEqual(short(await all), ["a cancelled", "b failed", "c done c.mp3"]);
});

test("stage 2: a tap that comes too late changes nothing", async () => {
	const net = new Network();
	const queue = downloads(net);
	const all = queue.start(["a", "b"]);
	await settle();
	net.finish("a");
	await settle();
	queue.cancel("a");
	queue.cancel("an episode from last week");
	net.finish("b");
	assert.deepEqual(short(await all), ["a done a.mp3", "b done b.mp3"]);
});

test("stage 2: a tap that comes too late does not cancel the next start", async () => {
	const net = new Network();
	const queue = downloads(net);
	const first = queue.start(["a"]);
	await settle();
	net.finish("a");
	assert.deepEqual(short(await first), ["a done a.mp3"]);
	queue.cancel("a");
	const second = queue.start(["a"]);
	await settle();
	assert.deepEqual(net.running(), ["a"], "nobody has cancelled the new start of a");
	net.finish("a");
	assert.deepEqual(short(await second), ["a done a.mp3"]);
});

test("stage 2: the x works on an episode that was cancelled and started again at once", async () => {
	const net = new Network();
	const queue = downloads(net);
	const first = queue.start(["a"]);
	await settle();
	queue.cancel("a");
	const second = queue.start(["a"]);
	await settle();
	assert.deepEqual(short(await first), ["a cancelled"]);
	assert.deepEqual(net.running(), ["a"], "the second start of a is being loaded");
	queue.cancel("a");
	await settle();
	assert.deepEqual(net.running(), [], "the x of the second start does nothing");
	assert.deepEqual(short(await second), ["a cancelled"]);
});

test("stage 2: a new start does not bring back what was cancelled in the list before", async () => {
	const net = new Network();
	const queue = downloads(net);
	const first = queue.start(["a", "b", "c", "d"]);
	await settle();
	queue.cancel("d"); // d is still waiting for its place
	const second = queue.start(["d"]);
	await settle();
	assert.deepEqual(net.started, ["a", "b", "c", "d"], "the second list has three free places of its own");
	net.finish("d");
	assert.deepEqual(short(await second), ["d done d.mp3"]);
	net.finish("a", "b", "c");
	await settle();
	assert.deepEqual(net.started, ["a", "b", "c", "d"], "the first list loads d again, which was cancelled there");
	assert.deepEqual(short(await first), ["a done a.mp3", "b done b.mp3", "c done c.mp3", "d cancelled"]);
});

test("stage 2: a cancelled episode can be started again", async () => {
	const net = new Network();
	const queue = downloads(net);
	const first = queue.start(["a"]);
	await settle();
	queue.cancel("a");
	assert.deepEqual(short(await first), ["a cancelled"]);
	const second = queue.start(["a"]);
	await settle();
	net.finish("a");
	assert.deepEqual(short(await second), ["a done a.mp3"]);
});
