import assert from "node:assert/strict";
import { test } from "node:test";
import { createSender } from "./sender.ts";

const url = "https://hooks.example.com/in";

test("a sender built from a URL alone gets the default timeout and retries", () => {
	const { settings } = createSender({ url });
	assert.equal(settings.url, url);
	assert.equal(settings.timeoutMs, 10_000);
	assert.equal(settings.retries, 3);
});

test("the settings a caller gives are kept, 0 retries included", () => {
	const { settings } = createSender({ url, timeoutMs: 2_000, retries: 0 });
	assert.equal(settings.timeoutMs, 2_000);
	assert.equal(settings.retries, 0, "retries: 0 turns retrying off");
});

test("a negative retry count is refused when the sender is built", () => {
	assert.throws(() => createSender({ url, retries: -1 }), RangeError);
});
