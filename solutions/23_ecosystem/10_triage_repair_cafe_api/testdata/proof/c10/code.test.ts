import assert from "node:assert/strict";
import { test } from "node:test";
import { signUp } from "./code.ts";

test("a lost answer leads to a second entry", async () => {
	const list: string[] = [];
	const place = await signUp({ item: "lamp" }, async ({ item }) => {
		list.push(item);
		if (list.length === 1) throw new Error("no answer");
		return list.length;
	});
	assert.equal(place, 2);
	assert.deepEqual(list, ["lamp", "lamp"]);
});
