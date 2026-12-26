import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { Downloads, type Result } from "./downloads.ts";
import { Network } from "./network.ts";

// Stage 1: `start(episodes)` loads the list with three places. A place that gets
// free goes to the next episode at once. The results stand in the order of the
// list, and an episode that fails becomes a result like the others.

/** Lets everything happen that can happen without the network. */
async function settle(): Promise<void> {
	for (let i = 0; i < 20; i++) await turn();
}

/** Results in short, such as "a done a.mp3" and "b failed". */
const short = (results: readonly Result[]): string[] =>
	results.map((result) => [result.episode, result.state, "file" in result ? result.file : ""].join(" ").trim());

test("stage 1: three at a time, and results in the order of the list", async () => {
	const net = new Network();
	const all = new Downloads(net.load).start(["a", "b", "c", "d", "e"]);
	await settle();
	assert.deepEqual(net.running(), ["a", "b", "c"]);
	net.finish("c", "a", "b");
	await settle();
	assert.deepEqual(net.running(), ["d", "e"]);
	net.finish("e", "d");
	assert.deepEqual(short(await all), ["a done a.mp3", "b done b.mp3", "c done c.mp3", "d done d.mp3", "e done e.mp3"]);
	assert.deepEqual(await new Downloads(net.load).start([]), []);
});

test("stage 1: the next episode begins when one is finished", async () => {
	const net = new Network();
	const all = new Downloads(net.load).start(["long", "b", "c", "d", "e"]);
	await settle();
	net.finish("b");
	await settle();
	assert.deepEqual(net.running(), ["long", "c", "d"], "b is finished, so d takes its place");
	net.finish("c", "d");
	await settle();
	net.finish("e", "long");
	assert.equal((await all).length, 5);
});

test("stage 1: an episode that fails does not disturb the others", async () => {
	const net = new Network();
	const all = new Downloads(net.load).start(["a", "b", "c", "d"]);
	await settle();
	net.break("b");
	await settle();
	assert.deepEqual(net.running(), ["a", "c", "d"], "b failed, so d takes its place");
	net.finish("a", "c", "d");
	const results = await all;
	assert.deepEqual(short(results), ["a done a.mp3", "b failed", "c done c.mp3", "d done d.mp3"]);
	const failed = results[1];
	assert.ok(failed?.state === "failed" && String(failed.error).includes("connection lost"), "the result carries the error");
});
