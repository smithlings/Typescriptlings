import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { pause } from "./code.ts";

test("each finished pause leaves a listener behind", async () => {
	const { signal } = new AbortController();
	for (let i = 0; i < 5; i++) await pause(1, signal);
	assert.equal(getEventListeners(signal, "abort").length, 5);
});

test("an abort that came before the call is missed", async () => {
	await pause(1, AbortSignal.abort());
	await assert.rejects(sleep(1, undefined, { signal: AbortSignal.abort() }), { name: "AbortError" });
});

test("the version in node:timers/promises cleans up", async () => {
	const { signal } = new AbortController();
	for (let i = 0; i < 5; i++) await sleep(1, undefined, { signal });
	assert.equal(getEventListeners(signal, "abort").length, 0);
});
