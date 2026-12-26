import assert from "node:assert/strict";
import { test } from "node:test";
import { ActivityFeed, type LoadEvents } from "./feed.ts";

function api(): LoadEvents & { calls: number } {
	const load = Object.assign(
		async () => {
			load.calls++;
			return [
				{ at: 1, text: "Ada opened #12" },
				{ at: 2, text: "Grace reviewed #12" },
				{ at: 3, text: "Linus merged #12" },
			];
		},
		{ calls: 0 },
	);
	return load;
}

const oldestFirst = ["Ada opened #12", "Grace reviewed #12", "Linus merged #12"];

test("the sidebar shows the newest events, newest first", async () => {
	const feed = new ActivityFeed(api());
	assert.deepEqual(await feed.latest(2), ["Linus merged #12", "Grace reviewed #12"]);
});

test("opening the sidebar again shows the same events", async () => {
	const feed = new ActivityFeed(api());
	const first = await feed.latest(2);
	const second = await feed.latest(2);
	assert.deepEqual(second, first, `the sidebar showed ${JSON.stringify(first)}, then ${JSON.stringify(second)}`);
});

test("the timeline stays oldest first after the sidebar loads", async () => {
	const feed = new ActivityFeed(api());
	await feed.latest(1);
	const got = await feed.timeline();
	assert.deepEqual(got, oldestFirst, `after the sidebar loaded, the timeline showed ${JSON.stringify(got)}`);
});

test("the events are fetched once", async () => {
	const load = api();
	const feed = new ActivityFeed(load);
	await Promise.all([feed.timeline(), feed.latest(2), feed.timeline()]);
	assert.equal(load.calls, 1);
});
