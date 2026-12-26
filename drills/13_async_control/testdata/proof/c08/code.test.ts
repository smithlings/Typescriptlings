import assert from "node:assert/strict";
import { test } from "node:test";
import { addItem } from "./code.ts";

const setup = (compares: boolean) => {
	let stored = { id: "l", version: 1, items: ["bread"] };
	return {
		load: async () => stored,
		save: async (list: typeof stored) => {
			if (compares && list.version !== stored.version) throw new Error("changed in the meantime");
			stored = { ...list, version: stored.version + 1 };
		},
	};
};

test("save compares: the second one is told", async () => {
	const lists = setup(true);
	const results = await Promise.allSettled([addItem(lists, "l", "milk"), addItem(lists, "l", "eggs")]);
	assert.deepEqual(results.map((r) => r.status), ["fulfilled", "rejected"]);
	await addItem(lists, "l", "eggs");
	assert.deepEqual((await lists.load()).items, ["bread", "milk", "eggs"]);
});

test("save does not compare: the milk is lost", async () => {
	const lists = setup(false);
	await Promise.all([addItem(lists, "l", "milk"), addItem(lists, "l", "eggs")]);
	assert.deepEqual((await lists.load()).items, ["bread", "eggs"]);
});
