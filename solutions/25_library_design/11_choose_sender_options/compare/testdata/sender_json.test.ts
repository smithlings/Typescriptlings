import assert from "node:assert/strict";
import { test } from "node:test";
import { createSender } from "./sender.ts";

const url = "https://hooks.example.com/in";

test("a sender takes extra headers, none by default", () => {
	assert.deepEqual({ ...createSender({ url }).settings.headers }, {});
	assert.equal(createSender({ url, headers: { "x-tenant": "t_1" } }).settings.headers["x-tenant"], "t_1");
});

test("settings stored as JSON read back with every field", () => {
	const { settings } = createSender({ url, retries: 1, headers: { "x-tenant": "t_1" } });
	assert.deepEqual(JSON.parse(JSON.stringify(settings)), {
		url,
		timeoutMs: 10_000,
		retries: 1,
		headers: { "x-tenant": "t_1" },
	});
});
