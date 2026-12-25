import assert from "node:assert/strict";
import { test } from "node:test";
import { answer } from "./code.ts";

test("fifty questions at once are all answered", async () => {
	const used = new Map<string, number>();
	const texts = await Promise.all(Array.from({ length: 50 }, () => answer(used, "v", "?", async () => "yes")));
	assert.equal(texts.filter((t) => t === "yes").length, 50);
	assert.equal(used.get("v"), 1);
});
