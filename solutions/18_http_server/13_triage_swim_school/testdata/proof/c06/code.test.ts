import assert from "node:assert/strict";
import { test } from "node:test";
import { cancelRoute } from "./code.ts";

test("whoever opens the link cancels the lesson, without a click on anything", async () => {
	const cancelled: string[] = [];
	const app = cancelRoute({ cancel: async (code) => cancelled.push(code) > 0 });
	await app.request("/cancel/kx81");
	assert.deepEqual(cancelled, ["kx81"]);
});
