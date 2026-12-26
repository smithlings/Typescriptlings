import assert from "node:assert/strict";
import { test } from "node:test";
import { popcornList } from "./code.ts";

test("everybody is on the list", async () => {
	const isMember = async (guest: string) => guest === "Ada";
	assert.deepEqual(await popcornList(["Ada", "Ben"], isMember), ["Ada", "Ben"]);
});
