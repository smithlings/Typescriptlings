// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { Downloads } from "../downloads.ts";
import { Network } from "../network.ts";

interface All {
	start(e: readonly string[], o?: { signal?: AbortSignal }): Promise<{ state: string }[]>;
	cancel(e: string): void;
}
const settle = async (): Promise<void> => {
	for (let i = 0; i < 20; i++) await turn();
};
const make = (net: Network): All => new Downloads(net.load) as unknown as All;
test("probe: x on a waiting episode, then a new start of it at once (a_new_start_revives_the_old_list)", async () => {
	const net = new Network();
	const q = make(net);
	const first = q.start(["a", "b", "c", "d"]);
	await settle();
	q.cancel("d");
	const second = q.start(["d"]);
	await settle();
	net.finish("d");
	await second;
	net.finish("a", "b", "c");
	await settle();
	assert.deepEqual(net.started, ["a", "b", "c", "d"], "the first list loads d, which was cancelled there");
	assert.equal((await first)[3]?.state, "cancelled");
});
test("probe: no listener is left after a failure or an x (leaves_a_listener_after_a_failure)", async () => {
	const net = new Network();
	const q = make(net);
	const w = new AbortController();
	const all = q.start(["a", "b"], { signal: w.signal });
	await settle();
	net.break("a");
	q.cancel("b");
	await all;
	assert.equal(getEventListeners(w.signal, "abort").length, 0);
});
